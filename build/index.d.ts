import IFPAnimation from "./interfaces/IFPAnimation";
/**
 * Parses GTA:SA's .ifp animation files (ANP3 format - confirmed the only
 * variant in use across both anim/ped.ifp and every entry in anim/anim.img).
 * Each file is a flat list of named animation clips, each a list of named
 * bone tracks (keyed to the same HAnim node IDs dff-reader exposes via
 * Geometry.animData), each a list of compressed keyframes (quaternion
 * rotation, optionally translation).
 *
 * The whole-file byte layout was reverse-engineered directly against
 * anim/ped.ifp (not from a written spec) and verified by parsing it
 * end-to-end: the read pointer lands exactly on EOF after all 294
 * animations, with zero slack - see this package's README for the full
 * layout and how each field was confirmed.
 */
declare class IFPReader {
    protected data: Uint8Array;
    packageName: string;
    animations: IFPAnimation[];
    constructor(data: Uint8Array);
    private parseAnimation;
    private parseBoneTrack;
    private parseKeyFrame;
    /**
     * Looks up an animation by name, case-insensitively - the game itself
     * resolves IDE/script animation references the same way, and real files
     * are inconsistent about casing (e.g. "WALK_player" vs "abseil").
     */
    getAnimation(name: string): IFPAnimation | undefined;
}
export default IFPReader;
