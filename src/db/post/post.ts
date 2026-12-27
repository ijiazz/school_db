import type { ToInsertType } from "@asla/yoursql";
import type { TextStructure } from "../type.ts";
import type { MediaLevel, MediaType } from "../sys.ts";
import type { ReviewStatus } from "../review.ts";

export type DbPost = {
  id: number;
  group_id: number | null;
  user_id: number;
  is_delete: boolean;
  is_hide: boolean;
  create_time: Temporal.Instant;
  update_time: Temporal.Instant;
  publish_time: Temporal.Instant | null;
  content_text: string | null;
  content_text_struct: TextStructure | null;
  like_count: number;
  dislike_count: number;
  comment_tree_id: number | null;
  options: string;
  review_status: ReviewStatus | null;
  review_id: number | null;
};
export type DbPostCreate = Omit<
  ToInsertType<
    DbPost,
    | "is_delete"
    | "is_hide"
    | "create_time"
    | "update_time"
    | "like_count"
    | "dislike_count"
    | "comment_tree_id"
    | "options"
  >,
  "id"
>;

export type DbPostLike = {
  post_id: number;
  user_id: number;
  create_time: Temporal.Instant;
  weight: number;
  reason: string | null;
};
export type DbPostLikeCreate = ToInsertType<DbPostLike, "create_time">;

export type DbPostAsset = {
  post_id: number;
  index: number;
  level: MediaLevel | null;
  type: MediaType;
  filename?: string;
};
export type DbPostAssetCreate = ToInsertType<DbPostAsset>;
