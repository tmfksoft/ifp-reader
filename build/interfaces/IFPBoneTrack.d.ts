import IFPKeyFrame from "./IFPKeyFrame";
export default interface IFPBoneTrack {
    boneName: string;
    boneId: number;
    keyFrameType: number;
    frames: IFPKeyFrame[];
}
