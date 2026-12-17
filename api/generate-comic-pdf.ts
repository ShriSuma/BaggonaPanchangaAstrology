import { handleGenerateComicPdfRequest } from "../src/comic/comicPipelineServer";

export const config = {
  maxDuration: 300,
};

export default async function handler(req: any, res: any) {
  return handleGenerateComicPdfRequest(req, res);
}
