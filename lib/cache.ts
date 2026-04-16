import { unstable_cache } from "next/cache";
import {
  listServices,
  listPackages,
  listPublishedPosts,
  listPortfolio,
  listTeam,
} from "./firestore";

const TTL = 60; // seconds

export const listServicesCached = unstable_cache(
  () => listServices(true),
  ["list-services"],
  { tags: ["services"], revalidate: TTL }
);

export const listPackagesCached = unstable_cache(
  () => listPackages(),
  ["list-packages"],
  { tags: ["services"], revalidate: TTL }
);

export const listPublishedPostsCached = unstable_cache(
  () => listPublishedPosts(),
  ["list-blog-published"],
  { tags: ["blog"], revalidate: TTL }
);

export const listPortfolioCached = unstable_cache(
  () => listPortfolio(true),
  ["list-portfolio-active"],
  { tags: ["portfolio"], revalidate: TTL }
);

export const listTeamCached = unstable_cache(
  () => listTeam(),
  ["list-team"],
  { tags: ["team"], revalidate: TTL }
);

