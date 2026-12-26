import { useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from "../services/supabase";

export default function Call() {
  const partnerId = Object.values(useParams())[0];
  const audioRef = useRef(null);
  const micRef = useRef(null);
  const [status, setStatus] = useState('Starting…');
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    let stopped = false;
    let channel;
    let pc;
    let queue = [];

    const send = (data) =>
      channel.send({ type: 'broadcast', event: 'signal', payload: data });

    function newPeer() {
      pc?.close();
      queue = [];
      pc = new RTCPeerConnection({
        iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: ['turn:in.relay.metered.ca:80', 'turn:in.relay.metered.ca:80?transport=tcp', 'turn:in.relay.metered.ca:443', 'turns:in.relay.metered.ca:443?transport=tcp'], username: import.meta.env.VITE_TURN_USER, credential: import.meta.env.VITE_TURN_PASSWORD }].filter((s) => !('username' in s) || s.username),
      });
      micRef.current.getTracks().forEach((t) => pc.addTrack(t, micRef.current));
      pc.onicecandidate = (e) => {
        if (e.candidate) send({ candidate: e.candidate.toJSON() });
      };
      pc.ontrack = (e) => {
        audioRef.current.srcObject = e.streams[0];
      };
      pc.onconnectionstatechange = () => setStatus(pc.connectionState);
    }

    async function handleSignal(payload, isCaller) {
      if (payload.ready) {
        if (isCaller) {
          newPeer();
          await pc.setLocalDescription(await pc.createOffer());
          send({ sdp: pc.localDescription.toJSON() });
        } else if (!payload.reply) {
          send({ ready: true, reply: true });
        }
      } else if (payload.sdp) {
        if (payload.sdp.type === 'offer') newPeer();
        await pc.setRemoteDescription(payload.sdp);
        for (const c of queue) await pc.addIceCandidate(c);
        queue = [];
        if (payload.sdp.type === 'offer') {
          await pc.setLocalDescription(await pc.createAnswer());
          send({ sdp: pc.localDescription.toJSON() });
        }
      } else if (payload.candidate) {
        if (pc?.remoteDescription) await pc.addIceCandidate(payload.candidate);
        else queue.push(payload.candidate);
      }
    }

    async function start() {
      const { data } = await supabase.auth.getUser();
      const myId = data.user.id;
      const mic = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (stopped) {
        mic.getTracks().forEach((t) => t.stop());
        return;
      }
      micRef.current = mic;

      await supabase.realtime.setAuth();
      if (stopped) return;

      const isCaller = myId < partnerId;
      const room = 'call-' + [myId, partnerId].sort().join('-');
      channel = supabase.channel(room, { config: { private: true } });

      channel.on('broadcast', { event: 'signal' }, ({ payload }) => {
        handleSignal(payload, isCaller).catch((err) =>
          setStatus('Error: ' + err.message)
        );
      });

      channel.subscribe((s) => {
        if (s === 'CHANNEL_ERROR') setStatus('Error: could not join the call');
        if (s === 'SUBSCRIBED') {
          setStatus('Waiting for your partner…'); const bell = supabase.channel('ring-' + partnerId, { config: { private: true } }); bell.httpSend('ring', { from: myId }).finally(() => supabase.removeChannel(bell));
          send({ ready: true });
        }
      });
    }

    start().catch((err) => setStatus('Error: ' + err.message));

    return () => {
      stopped = true;
      pc?.close();
      micRef.current?.getTracks().forEach((t) => t.stop());
      if (channel) supabase.removeChannel(channel);
    };
  }, [partnerId]);

  function toggleMute() {
    micRef.current?.getAudioTracks().forEach((t) => {
      t.enabled = muted;
    });
    setMuted(!muted);
  }

  return (
    <div className="panel call-card">
      <div className="call-fox">&#129418;</div>
      <h2>Voice call</h2>
      <p className="call-status">{status === 'connected' ? 'Connected! Say hello' : status}</p>
      <audio ref={audioRef} autoPlay />
      <div className="call-buttons">
        <button onClick={toggleMute}>{muted ? 'Unmute' : 'Mute'}</button>
        <Link className="end-call" to={`/chat/${partnerId}`}>End call</Link>
      </div>
    </div>
  );
}
