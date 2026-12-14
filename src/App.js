import { useEffect, useMemo, useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import Atelier from "./components/Atelier";
import Community from "./components/Community";
import { Flourish } from "./components/Bits";
import Board from "./components/Board";
import Gate from "./components/Gate";
import Hall from "./components/Hall";
import Passport from "./components/Passport";
import PollRoom from "./components/PollRoom";
import Shell from "./components/Shell";
import { pullChamber, pushEvent, sealBallot, sealClose, sealPoll } from "./lib/nostr";
import { mergeBallots, mergePolls } from "./lib/polls";
import { BADGES, blankProfile, grant, todayKey } from "./lib/profile";
import { readPollId, writePollId } from "./lib/invite";
import { loadStore, saveStore } from "./lib/store";

function ping(title, detail) {
  toast.custom(
    (item) => (
      <div className={`toast-card ${item.visible ? "toast-in" : ""}`}>
        <strong>{title}</strong>
        <span>{detail}</span>
      </div>
    ),
    { duration: 2800 }
  );
}

function hydrate(profile) {
  return {
    ...blankProfile(),
    ...profile,
    opened: profile?.opened || [],
    seenBadges: profile?.seenBadges || [],
  };
}

export default function App() {
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState(null);
  const [profiles, setProfiles] = useState({});
  const [profile, setProfile] = useState(blankProfile());
  const [ownedPolls, setOwnedPolls] = useState([]);
  const [ownedBallots, setOwnedBallots] = useState([]);
  const [closedIds, setClosedIds] = useState([]);
  const [view, setView] = useState("hall");
  const [activeId, setActiveId] = useState(null);
  const [inviteId, setInviteId] = useState(() => readPollId());
  const [studioSeed, setStudioSeed] = useState(null);
  const [relay, setRelay] = useState("search");
  const [flourish, setFlourish] = useState(null);

  const polls = useMemo(
    () => mergePolls([], ownedPolls).map((poll) => (closedIds.some((c) => c.pollId === poll.id && c.by === poll.author) ? { ...poll, closed: true } : poll)),
    [ownedPolls, closedIds]
  );
  const ballots = useMemo(
    () => mergeBallots([], ownedBallots).filter((ballot) => !ballot.seed && !String(ballot.pollId).startsWith("seed-")),
    [ownedBallots]
  );

  useEffect(() => {
    const saved = loadStore();
    if (saved?.session) {
      setSession(saved.session);
      setProfile(hydrate(saved.profiles?.[saved.session.pk]));
    }
    if (saved?.profiles) setProfiles(saved.profiles);
    if (Array.isArray(saved?.polls)) {
      setOwnedPolls(saved.polls.filter((poll) => !poll.seed && !String(poll.id).startsWith("seed-")));
    }
    if (Array.isArray(saved?.ballots)) {
      setOwnedBallots(saved.ballots.filter((ballot) => !ballot.seed && !String(ballot.pollId).startsWith("seed-")));
    }
    if (Array.isArray(saved?.closedIds)) setClosedIds(saved.closedIds);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    saveStore({ session, profiles, polls: ownedPolls, ballots: ownedBallots, closedIds });
  }, [ready, session, profiles, ownedPolls, ownedBallots, closedIds]);

  useEffect(() => {
    if (!session) return;
    let cancel = false;
    setRelay("search");
    pullChamber()
      .then((found) => {
        if (cancel) return;
        const nextPolls = [];
        const nextBallots = [];
        const nextClosed = [];
        found.forEach((item) => {
          if (item.type === "poll" && item.poll.options.length >= 2) nextPolls.push(item.poll);
          if (item.type === "ballot") nextBallots.push(item.ballot);
          if (item.type === "close") nextClosed.push({ pollId: item.pollId, by: item.by });
        });
        if (nextPolls.length) {
          setOwnedPolls((prev) => mergePolls(prev, nextPolls));
        }
        if (nextBallots.length) {
          setOwnedBallots((prev) => mergeBallots(prev, nextBallots));
        }
        if (nextClosed.length) {
          setClosedIds((prev) => [...prev, ...nextClosed]);
        }
        setRelay(nextPolls.length || nextBallots.length ? "live" : "quiet");
      })
      .catch(() => {
        if (!cancel) setRelay("offline");
      });
    return () => {
      cancel = true;
    };
  }, [session]);

  const celebrate = (result) => {
    if (!result.unlocked.length) return;
    window.setTimeout(() => {
      result.unlocked.forEach((id) => {
        const badge = BADGES.find((item) => item.id === id);
        if (badge) ping("Badge", badge.name);
      });
    }, 1500);
  };

  const applyGrant = (kind, extra) => {
    const result = grant(profile, kind, extra);
    setProfile(result.profile);
    setProfiles((prev) => ({ ...prev, [session.pk]: result.profile }));
    celebrate(result);
    return result;
  };

  useEffect(() => {
    if (!ready || !session || !inviteId) return;
    setActiveId(inviteId);
    setView("poll");
  }, [ready, session, inviteId]);

  useEffect(() => {
    if (!ready || !session || profile.lastDay === todayKey()) return;
    const result = grant(profile, "visit");
    setProfile(result.profile);
    setProfiles((prev) => ({ ...prev, [session.pk]: result.profile }));
    if (result.gained) ping("Streak", `Day ${result.profile.streak}. +${result.gained} XP`);
    result.unlocked.forEach((id) => {
      const badge = BADGES.find((item) => item.id === id);
      if (badge) ping("Badge", badge.name);
    });
  }, [ready, session, profile]);

  const enter = (identity) => {
    const { nsec, ...next } = identity;
    setSession(next);
    setProfile(hydrate(profiles[next.pk]));
    if (readPollId()) {
      setInviteId(readPollId());
      setActiveId(readPollId());
      setView("poll");
      return;
    }
    setView(next.admin ? "atelier" : "hall");
  };

  const openPoll = (id) => {
    writePollId(id);
    setInviteId(id);
    setActiveId(id);
    setView("poll");
    const result = applyGrant("read", { pollId: id });
    if (result.gained) ping("Reading", `+${result.gained} XP`);
  };

  const leavePoll = () => {
    writePollId(null);
    setInviteId(null);
    setView("hall");
  };

  const vote = async (poll, optionId) => {
    let sealed;
    try {
      sealed = await sealBallot(session.sk, session.pk, {
      id: "pending",
      pollId: poll.id,
      optionId,
      pubkey: session.pk,
      name: session.name,
    });
    } catch (err) {
      ping("Signer", err.message);
      return;
    }
    const { event, ...stored } = sealed;
    setOwnedBallots((prev) => mergeBallots(prev, [stored]));
    const result = applyGrant("vote");
    const label = poll.options.find((option) => option.id === optionId)?.label || "Choice";
    setFlourish({ option: label, gained: result.gained });
    window.setTimeout(() => setFlourish(null), 1600);
    const accepted = await pushEvent(event);
    ping(
      accepted ? "Relay" : "Chamber",
      accepted ? "The ballot was accepted." : "Ballot kept here. The relay did not answer."
    );
  };

  const create = async (draft) => {
    let sealed;
    try {
      sealed = await sealPoll(session.sk, session.pk, { ...draft, authorName: session.name });
    } catch (err) {
      ping("Signer", err.message);
      return;
    }
    setOwnedPolls((prev) => [sealed.poll, ...prev]);
    applyGrant("create");
    const accepted = await pushEvent(sealed.event);
    ping(
      accepted ? "Relay" : "Chamber",
      accepted ? "The poll is live. Copy the invite link." : "Poll kept here. The relay did not answer."
    );
    openPoll(sealed.poll.id);
  };

  const close = async (poll) => {
    let event;
    try {
      event = await sealClose(session.sk, session.pk, poll.id);
    } catch (err) {
      ping("Signer", err.message);
      return;
    }
    setClosedIds((prev) => [...prev, { pollId: poll.id, by: session.pk }]);
    const accepted = await pushEvent(event);
    ping(accepted ? "Relay" : "Chamber", accepted ? "Poll closed on the relay." : "Poll closed in the chamber.");
  };

  if (!ready) {
    return <div className="grid min-h-screen place-items-center font-display text-4xl">Chamber…</div>;
  }

  return (
    <>
      <Toaster
        position="top-center"
        containerStyle={{ top: session ? 108 : 16 }}
        toastOptions={{
          style: {
            background: "transparent",
            boxShadow: "none",
            padding: 0,
            maxWidth: "min(420px, calc(100vw - 32px))",
          },
        }}
      />
      {!session ? (
        <Gate onEnter={enter} />
      ) : (
        <Shell
          session={session}
          profile={profile}
          relay={relay}
          view={view}
          onView={(next) => {
            if (next !== "poll") {
              writePollId(null);
              setInviteId(null);
            }
            setView(next);
          }}
          onLeave={() => {
            setSession(null);
            setView("hall");
          }}
        >
          {view === "hall" && (
            <Hall polls={polls} ballots={ballots} onOpen={openPoll} pubkey={session.pk} profile={profile} />
          )}
          {view === "poll" && polls.some((item) => item.id === activeId) && (
            <PollRoom
              poll={polls.find((item) => item.id === activeId)}
              ballots={ballots}
              pubkey={session.pk}
              onBack={leavePoll}
              onVote={vote}
            />
          )}
          {view === "poll" && !polls.some((item) => item.id === activeId) && (
            <article className="poll-card">
              <p className="eyebrow">Invite</p>
              <h1 className="display mt-3 text-4xl">Looking for this poll.</h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink/70">
                The chamber is asking the relays for it. If it was just published, it can take a moment.
              </p>
              <button type="button" className="btn-ghost mt-6" onClick={leavePoll}>
                All polls
              </button>
            </article>
          )}
          {view === "passport" && <Passport session={session} profile={profile} />}
          {view === "board" && <Board session={session} profile={profile} polls={polls} ballots={ballots} />}
          {view === "community" && session.admin && (
            <Community
              session={session}
              polls={polls}
              ballots={ballots}
              onDraft={(draft) => {
                setStudioSeed({ at: Date.now(), draft });
                setView("atelier");
              }}
            />
          )}
          {view === "atelier" && session.admin && (
            <Atelier
              polls={polls}
              ballots={ballots}
              pubkey={session.pk}
              onCreate={create}
              onClose={close}
              seed={studioSeed}
            />
          )}
        </Shell>
      )}
      {flourish && <Flourish option={flourish.option} gained={flourish.gained} />}
    </>
  );
}
