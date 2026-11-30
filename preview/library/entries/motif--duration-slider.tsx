import * as componentModule from "../vendor/motif/ui/motif/duration-slider.tsx";

export {componentModule};
export const metadata={"id": "motif--duration-slider", "lib": "motif", "name": "duration-slider", "entryName": "duration-slider", "title": "Duration Slider", "description": "Duration as a compact clip on a timeline: drag the playhead, read the live value in a HUD, commit one settled number on release.", "officialExample": null, "hasChildren": false, "cssVars": {}, "css": {}, "source": "library/vendor/motif/ui/motif/duration-slider.tsx", "category": "agent", "exports": ["DurationSlider"], "interfaces": [{"name": "DurationSliderProps", "required": [["max", "number"], ["min", "number"], ["onCommit", "(value: string) => void"], ["value", "string | number"]]}]};
