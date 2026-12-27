"use client";

import { useState } from "react";
import PostList from "@/components/PostList";
import { posts, topics, type Topic } from "@/lib/blog";

export default function Notes() {
  const [topic, setTopic] = useState<Topic | null>(null);
  const shown = topic ? posts.filter((p) => p.topic === topic) : posts;
  return (
    <>
      <div className="flt" role="group" aria-label="Filter by topic">
        <button type="button" aria-pressed={!topic} onClick={() => setTopic(null)}>All</button>
        {topics.map((t) => <button key={t} type="button" aria-pressed={topic === t} onClick={() => setTopic(t)}>{t}</button>)}
      </div>
      <PostList posts={shown} />
    </>
  );
}
