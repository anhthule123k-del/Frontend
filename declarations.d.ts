declare module "expo-camera" {
  import * as React from "react";

  export class Camera extends React.Component<any> {
    takePictureAsync(options?: any): Promise<any>;
    static requestCameraPermissionsAsync(): Promise<any>;
    static getCameraPermissionsAsync(): Promise<any>;
  }
}
