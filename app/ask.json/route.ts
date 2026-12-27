import { buildIndex } from "@/lib/ask-index";

export const dynamic = "force-static";

export const GET = () => Response.json(buildIndex());
