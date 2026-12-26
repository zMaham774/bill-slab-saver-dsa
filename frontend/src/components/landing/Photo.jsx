import { useState } from "react";

// A photo from public/images. If the file isn't there, nothing is drawn
// and the background colour behind it shows instead.
export default function Photo({ name, className = "" }) {
  const [missing, setMissing] = useState(false);
  if (missing) return null;
  return <img src={`/images/${name}`} alt="" onError={() => setMissing(true)} className={`object-cover ${className}`} />;
}
