import { Avatar, Style } from "@dicebear/core";
import bottts from "@dicebear/styles/bottts.json";
import constellation from "@dicebear/styles/constellation.json";
import initials from "@dicebear/styles/initials.json";
import lineFaces from "@dicebear/styles/line-face.json";
import lorelei from "@dicebear/styles/lorelei.json";
import pixelArt from "@dicebear/styles/pixel-art.json";
import shapeGrid from "@dicebear/styles/shape-grid.json";
import shapes from "@dicebear/styles/shapes.json";
import stack from "@dicebear/styles/stack.json";
import glass from "@dicebear/styles/glass.json";
import Image from "next/image";
import { useMemo } from "react";

interface RandomAvatarProps {
  value?: string;
  type?:
  | "shape"
  | "character"
  | "pixelArt"
  | "initials"
  | "bottts"
  | "lineFaces"
  | "shapeGrid"
  | "constellation"
  | "stack"
  | "glass"
  size?: number;
  radius?: number;
}

const avatarStyles = {
  shape: new Style(shapes),
  character: new Style(lorelei),
  pixelArt: new Style(pixelArt),
  initials: new Style(initials),
  bottts: new Style(bottts),
  lineFaces: new Style(lineFaces),
  shapeGrid: new Style(shapeGrid),
  constellation: new Style(constellation),
  stack: new Style(stack),
  glass: new Style(glass),
};

export const RandomAvatar = ({
  value,
  type = "initials",
  size = 30,
  radius,
}: RandomAvatarProps) => {
  const avatar = useMemo(
    () =>
      new Avatar(avatarStyles[type], {
        seed: value || "avatar",
        size,
        borderRadius: radius,
      }).toDataUri(),
    [value, type, size, radius],
  );

  return (
    <Image
      src={avatar}
      alt={value ? `${value} avatar` : "Avatar"}
      width={size}
      height={size}
    />
  );
};
