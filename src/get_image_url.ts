import { sha256 } from "js-sha256";
import { staticFile } from "remotion";

export function getImageUrl(name: string) {
  if (name.startsWith("role_icons")) {
    return staticFile("/" + name);
  }

  const extension = name
    .split(".")
    .reduce((_, b) => b)
    .split("?")[0];
  const hashed_name = sha256(name);
  return staticFile(`/hashed_files/${hashed_name}.${extension}`);
}
