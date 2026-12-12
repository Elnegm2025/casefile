import type { LensEvidenceCard, LensFrameExcerpt, LensTextExcerpt } from "../contracts/lens";
import type { Content, FullContent } from "../oriane/client";

function isFullVideo(media: Content["media"][number] | FullContent["media"][number]): media is FullContent["media"][number] {
  return "frames" in media && Array.isArray(media.frames);
}

function verifiedMediaUrl(url: string | null | undefined) {
  try {
    const parsed = new URL(url ?? "");
    return parsed.origin === "https://social-catalog-static.oriane.xyz" && !parsed.username && !parsed.password
      ? parsed.href : null;
  } catch {
    return null;
  }
}

function excerpt(text: string | null | undefined, limit = 500) {
  return text?.trim().slice(0, limit) || null;
}

export function toEvidenceCard(row: Content | FullContent, selected?: {
  timestamps?: readonly number[];
  transcriptCues?: readonly number[];
}): LensEvidenceCard | undefined {
  if (row.format !== "video" || !/^cnt_[a-z\d]+$/i.test(row.id) || !row.profileHandle?.trim() ||
      !/^\d{4}-\d{2}-\d{2}T/.test(row.publishedAt) || !Number.isFinite(Date.parse(row.publishedAt))) return;
  const { platform, platformId } = row;
  const creator = row.profileHandle;
  let links: Pick<LensEvidenceCard, "url" | "playbackUrl">;
  if (platform === "youtube" && /^[\w-]{11}$/.test(platformId)) {
    links = { url: `https://www.youtube.com/watch?v=${platformId}`,
      playbackUrl: `https://www.youtube-nocookie.com/embed/${platformId}` };
  } else if (platform === "tiktok" && /^\d{15,24}$/.test(platformId) && /^[\w.]+$/.test(creator)) {
    links = { url: `https://www.tiktok.com/@${creator}/video/${platformId}`,
      playbackUrl: `https://www.tiktok.com/player/v1/${platformId}?description=0&music_info=0&autoplay=0` };
  } else return;
  const video = row.media.find(({ type }) => type === "video");
  const transcript: LensTextExcerpt[] = [], ocr: LensTextExcerpt[] = [], frames: LensFrameExcerpt[] = [];
  if (video && isFullVideo(video)) {
    for (const frame of video.frames ?? []) {
      if (frames.length >= 4) break;
      if (selected?.timestamps && !selected.timestamps.includes(frame.timestampSeconds)) continue;
      const url = verifiedMediaUrl(frame.url);
      if (!url || !Number.isFinite(frame.timestampSeconds) || frame.timestampSeconds < 0) continue;
      const text = [...new Set((frame.onScreenTextRegions ?? []).flatMap(({ text }) => excerpt(text) ?? []))].slice(0, 5);
      frames.push({ url, timestampSeconds: frame.timestampSeconds, ocr: text });
      for (const part of text) ocr.push({ text: part, timestampSeconds: frame.timestampSeconds });
    }
    if (!ocr.length) for (const raw of (video.onScreenText ?? []).slice(0, 5)) {
      const text = excerpt(raw);
      if (text) ocr.push({ text, timestampSeconds: null });
    }
    for (const chunk of video.transcriptChunks ?? []) {
      if (transcript.length >= 6) break;
      if (selected?.transcriptCues && !selected.transcriptCues.includes(chunk.startSeconds)) continue;
      const text = excerpt(chunk.text);
      if (text && Number.isFinite(chunk.startSeconds) && chunk.startSeconds >= 0) {
        transcript.push({ text, timestampSeconds: chunk.startSeconds });
      }
    }
    if (!transcript.length) {
      const text = excerpt(video.transcript);
      if (text) transcript.push({ text, timestampSeconds: null });
    }
  }
  return {
    orianeId: row.id, platform, platformId, creator, ...links,
    title: excerpt(row.title, 250), caption: excerpt(row.caption ?? video?.caption, 1600),
    views: Number.isSafeInteger(row.viewsCount) && row.viewsCount! >= 0 ? row.viewsCount : null,
    publishedAt: row.publishedAt, thumbnailUrl: verifiedMediaUrl(row.thumbnailMediaUrl),
    transcript, ocr, frames,
  };
}
