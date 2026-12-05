export type PhotoStatus = 'published' | 'hidden' | 'deleted';

export type WeddingEvent = {
  id: string;
  slug: string;
  name: string;
  sort_order: number;
};

export type Photo = {
  id: string;
  event_id: string | null;
  uploader_name: string | null;
  wish: string | null;
  original_name: string | null;
  mime_type: string | null;
  byte_size: number | null;
  width: number | null;
  height: number | null;
  preview_key: string;
  preview_url: string;
  drive_file_id: string | null;
  status: PhotoStatus;
  reaction_count: number;
  created_at: string;
};
