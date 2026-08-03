import IFPKeyFrame from "./IFPKeyFrame";

export default interface IFPBoneTrack {
	// Matches this bone's name in the target DFF's FrameList, e.g. "Pelvis",
	// "L UpperArm" - not reliable for matching to a skeleton on its own
	// (case/whitespace vary between files), use boneId instead.
	boneName: string,

	// Matches the target DFF's per-frame HAnim_PLG nodeId (see dff-reader's
	// Geometry.animData) - the actual, reliable way to target a specific
	// bone. Verified against a real ped model (army.dff): the same semantic
	// IDs turned up in both files independently (Root=0, Pelvis=1, Spine=2,
	// R Clavicle=21, R UpperArm=22, L Thigh=41, R Thigh=51, etc).
	boneId: number,

	// 3 = compressed rotation only, 4 = compressed rotation + translation.
	// Every track encountered across ped.ifp and anim.img used one of these
	// two - other values aren't handled.
	keyFrameType: number,

	frames: IFPKeyFrame[],
}
