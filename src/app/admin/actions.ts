"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isAdmin, signIn, signOut } from "../../utils/auth";
import { events, toId } from "../../utils/db";
import { destroyImage, findImage, isPosterId, uploadTicket } from "../../utils/cloudinary";
import { MAX_POSTER_BYTES, parseEvent } from "../../utils/event";

export type State = { error?: string; ok?: boolean; id?: string };

export async function login(_: State, form: FormData): Promise<State> {
  if (!(await signIn(String(form.get("password") ?? "")))) {
    await new Promise((r) => setTimeout(r, 1000)); // slows down guessing
    return { error: "Wrong password." };
  }
  redirect("/admin");
}

export async function logout() {
  await signOut();
  redirect("/admin");
}

// Every action checks the session itself: they can be called without ever opening the page
async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin");
}

function refresh(id?: string) {
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/events");
  if (id) revalidatePath(`/events/${id}`);
}

export async function signUpload() {
  await requireAdmin();
  try {
    return uploadTicket();
  } catch (error) {
    console.error(error);
    return null;
  }
}

/** Creates an event, or changes the one named by `id`. A change keeps the old poster unless a new one was uploaded. */
export async function saveEvent(_: State, form: FormData): Promise<State> {
  await requireAdmin();
  const _id = toId(form.get("id"));
  const posterId = String(form.get("posterId") ?? "");
  if (posterId && !isPosterId(posterId)) return { error: "Choose the poster again." };
  // nothing uploaded is kept unless the event is saved
  const reject = async (error: string) => {
    if (posterId) await destroyImage(posterId);
    return { error };
  };

  const parsed = parseEvent(form);
  if (!parsed.data) return reject(parsed.error!);

  let id = _id?.toString();
  let replaced: string | undefined;
  try {
    let poster;
    if (posterId) {
      const image = await findImage(posterId);
      if (!image) return reject("The poster did not arrive. Choose it again.");
      const { width, height, bytes, url } = image;
      if (bytes > MAX_POSTER_BYTES) return reject("The poster must be 10 MB or smaller.");
      poster = { width, height, poster: url, posterId, auto: form.get("auto") === "1" };
    } else if (!_id) return { error: "The poster did not arrive. Try again." };

    const collection = await events();
    if (_id) {
      const before = await collection.findOneAndUpdate({ _id }, { $set: { ...parsed.data, ...poster } });
      if (!before) return reject("This event no longer exists.");
      if (poster) replaced = before.posterId;
    } else {
      id = (await collection.insertOne({ ...parsed.data, ...poster!, show: false, popup: false })).insertedId.toString();
    }
  } catch (error) {
    console.error(error);
    return reject("The event was not saved: the database or Cloudinary could not be reached.");
  }
  if (replaced) await destroyImage(replaced);
  refresh(id);
  return { ok: true, id };
}

export async function setFlag(form: FormData) {
  await requireAdmin();
  const _id = toId(form.get("id"));
  const flag = form.get("flag");
  if (!_id || (flag !== "show" && flag !== "popup")) return;
  await (await events()).updateOne({ _id }, { $set: { [flag]: form.get("value") === "true" } });
  refresh();
}

export async function removeEvent(form: FormData): Promise<State> {
  await requireAdmin();
  const _id = toId(form.get("id"));
  if (!_id) return { error: "This event no longer exists." };
  const gone = await (await events()).findOneAndDelete({ _id });
  if (gone?.posterId) await destroyImage(gone.posterId);
  refresh(_id.toString());
  return { ok: true };
}
