export default interface IFPKeyFrame {
    time: number;
    quaternion: {
        x: number;
        y: number;
        z: number;
        w: number;
    };
    translation?: {
        x: number;
        y: number;
        z: number;
    };
}
