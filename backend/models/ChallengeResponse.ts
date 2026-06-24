import mongoose, { Schema, Document } from "mongoose";

export interface IChallengeResponse extends Document {
  user_id: string;
  email_id: string;
  college_roll_number: string;
  input_data: string[];
  hierarchies: Array<{
    root: string;
    tree: Record<string, any>;
    depth?: number;
    has_cycle?: boolean;
  }>;
  invalid_entries: string[];
  duplicate_edges: string[];
  summary: {
    total_trees: number;
    total_cycles: number;
    largest_tree_root: string;
  };
  createdAt: Date;
}

const ChallengeResponseSchema: Schema = new Schema(
  {
    user_id: { type: String, required: true },
    email_id: { type: String, required: true },
    college_roll_number: { type: String, required: true },
    input_data: { type: [String], required: true },
    hierarchies: [
      {
        root: { type: String, required: true },
        tree: { type: Schema.Types.Mixed, default: {} },
        depth: { type: Number },
        has_cycle: { type: Boolean }
      }
    ],
    invalid_entries: { type: [String], default: [] },
    duplicate_edges: { type: [String], default: [] },
    summary: {
      total_trees: { type: Number, required: true },
      total_cycles: { type: Number, required: true },
      largest_tree_root: { type: String, default: "" }
    }
  },
  {
    timestamps: true
  }
);

export default mongoose.model<IChallengeResponse>("ChallengeResponse", ChallengeResponseSchema);
