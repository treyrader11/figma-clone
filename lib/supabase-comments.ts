// lib/supabase-comments.ts
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(process.SUPABASE_URL, process.SUPABASE_KEY);

export const addComment = async (comment: {
  x: number;
  y: number;
  text: string;
  canvas_id: string;
}) => {
  const { data, error } = await supabase.from("comments").insert([comment]);

  return { data, error };
};

export const getComments = async (canvas_id: string) => {
  const { data, error } = await supabase
    .from("comments")
    .select("*")
    .eq("canvas_id", canvas_id)
    .eq("resolved", false);

  return { data, error };
};
