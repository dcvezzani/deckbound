import { z } from 'zod';

/** One image in a player's private image library (image-library). */
export interface LibraryImage {
  id: string;
  name: string;
  addedAt: number;
  /** Use in the player's own decks (current version, or the unsaved draft when there is one). */
  uses: {
    cards: number;
    deckBacks: number;
    decks: number;
    /** dice-images: how many of the player's own die designs show it (missing = none). */
    dice?: number;
  };
  /** card-image-editing: the original kept for editing (several entries can share one), if any. */
  original?: { id: string; bytes: number } | null;
  /** card-image-editing: how this image was framed from its original, if it was edited. */
  edit?: ImageEdit | null;
}

/** card-image-editing: a crop of the original, after a quarter-turn rotation, in the rotated original's pixels. */
export const ImageEditSchema = z.object({
  rotate: z.union([z.literal(0), z.literal(90), z.literal(180), z.literal(270)]),
  x: z.number().int().min(-40000).max(40000),
  y: z.number().int().min(-40000).max(40000),
  w: z.number().int().min(8).max(40000),
  h: z.number().int().min(8).max(40000),
  /**
   * card-image-editing (crop box): 'contain' centres the crop at its own shape in the card with transparent space
   * around it; 'fill' (or missing: edits saved before the crop box) stretches the card-shaped frame to the card.
   */
  fit: z.enum(['contain', 'fill']).optional(),
});
export type ImageEdit = z.infer<typeof ImageEditSchema>;
export const DeleteOriginals = z.object({ images: z.array(z.string().regex(/^[a-f0-9]{64}$/)).min(1).max(2000) });

export const LibraryImageName = z.string().trim().min(1).max(100);
export const RenameLibraryImage = z.object({ name: LibraryImageName });

/** The display name for an uploaded file: its name without the extension. */
export function imageNameFromFile(fileName: string | undefined): string {
  const stem = (fileName ?? '').replace(/^.*[\\/]/, '').replace(/\.[^.]+$/, '').trim();
  return stem && stem !== 'blob' ? stem.slice(0, 100) : 'Image';
}
