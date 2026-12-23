import mongoose, { type Model, type Schema } from "mongoose";

/** Next.js re-evaluates modules in development: recompile there, so schema edits apply without a restart. */
export function getModel<T>(name: string, schema: Schema): Model<T> {
  if (process.env.NODE_ENV === "development" && mongoose.models[name]) mongoose.deleteModel(name);
  return (mongoose.models[name] as Model<T>) ?? mongoose.model<T>(name, schema as unknown as Schema<T>);
}
