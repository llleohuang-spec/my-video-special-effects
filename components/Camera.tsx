import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";

export type CameraProps = {
  /** 镜头中心（画面坐标，默认画面中心） */
  focus?: [number, number];
  zoom?: number;
  rotate?: number;
  /** 镜头位移（像素），正值向右/向下 */
  offset?: [number, number];
  children: React.ReactNode;
  style?: React.CSSProperties;
};

/**
 * 镜头容器：围绕焦点缩放/旋转/平移。
 * 用于推近、拉远、跟随主体、局部观察。
 */
export const Camera: React.FC<CameraProps> = ({
  focus,
  zoom = 1,
  rotate = 0,
  offset = [0, 0],
  children,
  style,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const fx = focus ? focus[0] : width / 2;
  const fy = focus ? focus[1] : height / 2;
  // 让焦点保持在画面中心：先平移到原点，再缩放旋转，再回到中心
  return (
    <AbsoluteFill style={{ overflow: "hidden", ...style }}>
      <AbsoluteFill
        style={{
          transformOrigin: `${fx}px ${fy}px`,
          transform: `translate(${offset[0]}px, ${offset[1]}px) rotate(${rotate}deg) scale(${zoom})`,
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
