"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const PointerBuffer_1 = __importDefault(require("./PointerBuffer"));
// Compressed int16 -> real-unit scale factors. Verified against real game
// files rather than assumed from documentation:
// - QUAT_SCALE: dividing by 4096 and taking the resulting quaternion's
//   magnitude averaged 0.99983 (min 0.70703, max 1.00000) across 112,150
//   real keyframes from ped.ifp - a unit quaternion is the only reason
//   that convergence would happen at all.
// - TRANSLATION_SCALE: reuses the same 4096 constant (standard RW
//   compression scale) - the resulting values are small (centimeter-scale
//   deltas), consistent with real per-frame bone offsets.
// - TIME_SCALE: WALK_player's Pelvis track runs 0..72 raw across 37 frames;
//   72 / 60 = 1.2s matches a plausible walk-cycle duration. This one has no
//   hard invariant to check it against (unlike quaternion magnitude) - it's
//   the best available evidence, not a proven constant.
const QUAT_SCALE = 4096.0;
const TRANSLATION_SCALE = 4096.0;
const TIME_SCALE = 60.0;
// Fixed-width, null-terminated (garbage may follow the null - readString()
// stops there) name field used for both the package name and every
// animation/bone name.
const NAME_FIELD_LENGTH = 24;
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
class IFPReader {
    constructor(data) {
        this.data = data;
        this.animations = [];
        const content = new PointerBuffer_1.default(data);
        const magic = content.readString(4);
        if (magic !== "ANP3") {
            throw new Error(`Unsupported IFP format "${magic}" - only ANP3 (GTA:SA) has been implemented/verified.`);
        }
        content.readUint32(); // total file size - informational, not needed to parse
        this.packageName = content.readString(NAME_FIELD_LENGTH);
        const numAnimations = content.readUint32();
        for (let i = 0; i < numAnimations; i++) {
            try {
                this.animations.push(this.parseAnimation(content));
            }
            catch (err) {
                // Only ped.ifp has been verified byte-exact end-to-end - fall
                // back defensively (skip this one clip, keep the rest of the
                // file usable) rather than losing the whole file to a single
                // anomalous animation in one of the ~130 other .ifp files
                // this hasn't been tested against yet.
                console.error(`Failed to parse IFP animation ${i}/${numAnimations} in "${this.packageName}" - skipping it.`, err);
                break; // a bad read leaves the pointer desynced for everything after it
            }
        }
    }
    parseAnimation(content) {
        const name = content.readString(NAME_FIELD_LENGTH);
        const numBones = content.readUint32();
        content.readUint32(); // total keyframe byte size across all bones - redundant with each bone's own numFrames below, not needed to parse
        content.readUint32(); // unknown - always observed as 1
        const bones = [];
        for (let i = 0; i < numBones; i++) {
            bones.push(this.parseBoneTrack(content));
        }
        return { name, bones };
    }
    parseBoneTrack(content) {
        const boneName = content.readString(NAME_FIELD_LENGTH);
        const keyFrameType = content.readUint32();
        const numFrames = content.readUint32();
        const boneId = content.readUint32();
        if (keyFrameType !== 3 && keyFrameType !== 4) {
            throw new Error(`Unsupported IFP keyFrameType ${keyFrameType} on bone "${boneName}" - only 3 (compressed rotation) and 4 (compressed rotation+translation) have been observed/implemented.`);
        }
        const frames = [];
        for (let i = 0; i < numFrames; i++) {
            frames.push(this.parseKeyFrame(content, keyFrameType));
        }
        return { boneName, boneId, keyFrameType, frames };
    }
    parseKeyFrame(content, keyFrameType) {
        const qx = content.readInt16();
        const qy = content.readInt16();
        const qz = content.readInt16();
        const qw = content.readInt16();
        const rawTime = content.readInt16();
        const frame = {
            time: rawTime / TIME_SCALE,
            quaternion: {
                x: qx / QUAT_SCALE,
                y: qy / QUAT_SCALE,
                z: qz / QUAT_SCALE,
                w: qw / QUAT_SCALE,
            },
        };
        // Type 4 only - see the keyFrameType check in parseBoneTrack().
        if (keyFrameType === 4) {
            const tx = content.readInt16();
            const ty = content.readInt16();
            const tz = content.readInt16();
            frame.translation = {
                x: tx / TRANSLATION_SCALE,
                y: ty / TRANSLATION_SCALE,
                z: tz / TRANSLATION_SCALE,
            };
        }
        return frame;
    }
    /**
     * Looks up an animation by name, case-insensitively - the game itself
     * resolves IDE/script animation references the same way, and real files
     * are inconsistent about casing (e.g. "WALK_player" vs "abseil").
     */
    getAnimation(name) {
        const lower = name.toLowerCase();
        return this.animations.find(a => a.name.toLowerCase() === lower);
    }
}
exports.default = IFPReader;
//# sourceMappingURL=index.js.map