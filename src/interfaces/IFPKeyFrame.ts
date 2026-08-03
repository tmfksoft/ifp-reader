export default interface IFPKeyFrame {
	// Seconds from the start of the clip. Compressed as an int16 in the raw
	// file (raw / 60.0) - verified against WALK_player (a real, known walk
	// cycle): its Pelvis track runs 0..72 raw, i.e. 0..1.2s, which matches a
	// plausible walk-cycle duration. Not independently confirmed beyond that
	// plausibility check (there's no invariant to verify it against the way
	// quaternion scale can be checked via unit length).
	time: number,

	quaternion: { x: number, y: number, z: number, w: number },

	// Only present on keyFrameType 4 tracks (rotation + translation).
	translation?: { x: number, y: number, z: number },
}
