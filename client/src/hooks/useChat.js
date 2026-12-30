import { markPractice } from "../services/spelling";
import { useCallback, useEffect, useState } from "react";
import useAuth from "./useAuth";
import { supabase } from "../services/supabase";
import { fetchMessages, sendMessage, subscribeToIncoming } from "../services/chat";

export default function useChat(partnerId) {
  const { user } = useAuth();
  const userId = user?.id;
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!userId || !partnerId) return;
    let active = true;
    fetchMessages(userId, partnerId)
      .then((list) => active && setMessages(list))
      .catch((e) => active && setError(e.message));
    const channel = subscribeToIncoming(userId, (msg) => {
      if (msg.sender_id !== partnerId) return;
      setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
    });
    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [userId, partnerId]);

  const send = useCallback(async (text, practise) => {
    setError("");
    try {
      const msg = await sendMessage(userId, partnerId, text); if (practise) markPractice(msg.id, text, practise);
      setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    }
  }, [userId, partnerId]);

  return { messages, send, error };
}


