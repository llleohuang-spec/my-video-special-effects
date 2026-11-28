import { registerRoot, Composition } from "remotion";
import { Preview } from "./Preview";

registerRoot(() => (
  <Composition id="Preview" component={Preview} durationInFrames={720} fps={30} width={1920} height={1080} />
));
