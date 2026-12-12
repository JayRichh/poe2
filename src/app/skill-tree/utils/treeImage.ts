import { getImageProps } from "next/image";

/** The tree image as TreeViewer requests it, so the server preload hits the same URL (#68). */
export const treeImage = getImageProps({
  src: "/skill-tree.png",
  alt: "",
  width: 2048,
  height: 2048,
  quality: 75,
  sizes: "100vw",
}).props;
