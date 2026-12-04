'use client';
import { useEffect, useState } from 'react';
export default function RotatingText({ words }: { words: string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => { const t = setInterval(() => setI(v => (v + 1) % words.length), 2200); return () => clearInterval(t); }, [words.length]);
  return <span key={i} className="inline-block animate-fadeup">{words[i]}</span>;
}
