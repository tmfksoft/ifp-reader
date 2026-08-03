import IFPBoneTrack from "./IFPBoneTrack";

export default interface IFPAnimation {
	// e.g. "WALK_player", "abseil" - matched case-insensitively by getAnimation()
	// since the game itself (IDE/script animation references) does too.
	name: string,
	bones: IFPBoneTrack[],
}
