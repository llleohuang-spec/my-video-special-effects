import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { SceneShell } from '../components/SceneShell';
import { SplitText } from '../components/SplitText';
import { Disk, Folder, KeyCap, Magnifier } from '../components/icons';
import { BOUNCE, COLORS, DISPLAY, MONO, SNAP, SOFT } from '../theme';

const fill = (style: React.CSSProperties = {}): React.CSSProperties => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  width: '100%',
  height: '100%',
  ...style,
});

/* ------------------------------------------------------------------ *
 * 01 — the lone "i" that grows a disk and closes into "i n't"
 * ------------------------------------------------------------------ */
export const SceneI: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const iIn = spring({ frame, fps, config: SNAP });
  const diskIn = spring({ frame: frame - 14, fps, config: BOUNCE });
  const tilt = interpolate(frame, [0, 59], [-6, -2], { extrapolateRight: 'clamp' });

  return (
    <SceneShell duration={60} background={COLORS.paper}>
      <AbsoluteFill style={fill({ flexDirection: 'row', gap: 44 })}>
        <div
          style={{
            fontFamily: DISPLAY,
            fontSize: 460,
            fontWeight: 900,
            fontStyle: 'italic',
            color: COLORS.ink,
            lineHeight: 0.8,
            transform: `scale(${0.7 + 0.3 * iIn}) rotate(${tilt}deg)`,
            opacity: Math.min(1, iIn * 2),
            letterSpacing: '-0.05em',
          }}
        >
          i
        </div>

        <div
          style={{
            transform: `scale(${diskIn}) rotate(${frame * 3}deg)`,
            opacity: Math.min(1, diskIn * 1.6),
            marginBottom: 60,
          }}
        >
          <Disk size={132} />
        </div>

        {frame > 26 ? (
          <div style={{ display: 'flex', alignItems: 'baseline', marginBottom: 40 }}>
            <SplitText
              text="n’t"
              size={168}
              delay={26}
              stagger={2}
              color={COLORS.inkSoft}
              config={SNAP}
              style={{ justifyContent: 'flex-start' }}
            />
          </div>
        ) : null}
      </AbsoluteFill>
    </SceneShell>
  );
};

/* ------------------------------------------------------------------ *
 * 02 — "focus" boxed in electric blue
 * ------------------------------------------------------------------ */
export const SceneFocus: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const boxIn = spring({ frame: frame - 2, fps, config: SNAP });
  const push = interpolate(frame, [0, 59], [1, 1.06], { extrapolateRight: 'clamp' });
  const lens = spring({ frame: frame - 18, fps, config: BOUNCE });

  return (
    <SceneShell duration={60} background={COLORS.white}>
      <AbsoluteFill style={fill({ alignItems: 'flex-start', paddingLeft: 150 })}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            padding: '18px 46px 30px 40px',
            background: COLORS.accentSoft,
            borderRadius: 18,
            transform: `translateX(${(1 - boxIn) * -260}px) scale(${push})`,
            opacity: Math.min(1, boxIn * 2),
          }}
        >
          <div style={{ transform: `scale(${lens})`, opacity: Math.min(1, lens * 1.5), marginTop: 18 }}>
            <Magnifier size={150} />
          </div>
          <div
            style={{
              fontFamily: DISPLAY,
              fontSize: 250,
              fontWeight: 900,
              fontStyle: 'italic',
              letterSpacing: '-0.055em',
              color: COLORS.ink,
              lineHeight: 0.84,
              marginLeft: -46,
            }}
          >
            ocus
          </div>
        </div>

        <div
          style={{
            fontFamily: MONO,
            fontSize: 22,
            color: COLORS.inkSoft,
            marginTop: 26,
            marginLeft: 8,
            opacity: interpolate(frame, [26, 40], [0, 1], { extrapolateRight: 'clamp' }),
          }}
        >
          on. |
        </div>
      </AbsoluteFill>
    </SceneShell>
  );
};

/* ------------------------------------------------------------------ *
 * 03 — "any thing" broken across the canvas
 * ------------------------------------------------------------------ */
export const SceneAnything: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const drift = interpolate(frame, [0, 54], [0, -34], { extrapolateRight: 'clamp' });

  const letters = ['t', 'h', 'i', 'n', 'g'];

  return (
    <SceneShell duration={55} background={COLORS.paper}>
      <AbsoluteFill style={fill({ justifyContent: 'flex-start', paddingTop: 96, alignItems: 'flex-start' })}>
        <SplitText
          text="any"
          size={200}
          delay={0}
          stagger={2}
          style={{ marginLeft: 150, justifyContent: 'flex-start' }}
        />

        <div style={{ position: 'relative', marginLeft: 150, marginTop: 10 }}>
          {letters.map((char, i) => {
            const p = spring({ frame: frame - 12 - i * 3, fps, config: SNAP });
            return (
              <div key={i}>
                <div
                  style={{
                    position: 'absolute',
                    left: i * 118 + drift,
                    top: i * 52,
                    fontFamily: DISPLAY,
                    fontSize: 210,
                    fontWeight: 900,
                    fontStyle: 'italic',
                    color: COLORS.ghost,
                    transform: `translateY(${(1 - p) * 60}px)`,
                    opacity: 0.7 * p,
                    letterSpacing: '-0.05em',
                    lineHeight: 1,
                  }}
                >
                  {char}
                </div>
                <div
                  style={{
                    position: 'absolute',
                    left: i * 118 + drift,
                    top: i * 52 - 12,
                    fontFamily: DISPLAY,
                    fontSize: 210,
                    fontWeight: 900,
                    fontStyle: 'italic',
                    color: COLORS.ink,
                    transform: `translateY(${(1 - p) * -70}px) rotate(${(1 - p) * 4}deg)`,
                    opacity: Math.min(1, p * 2),
                    letterSpacing: '-0.05em',
                    lineHeight: 1,
                  }}
                >
                  {char}
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </SceneShell>
  );
};

/* ------------------------------------------------------------------ *
 * 04 — the rotating word-ring around a tiny name plate
 * ------------------------------------------------------------------ */
const Ring: React.FC<{
  radius: number;
  size: number;
  text: string;
  speed: number;
  color: string;
  opacity: number;
  frame: number;
}> = ({ radius, size, text, speed, color, opacity, frame }) => {
  const chars = text.split('');
  const step = 360 / chars.length;
  return (
    <div
      style={{
        position: 'absolute',
        width: radius * 2,
        height: radius * 2,
        transform: `rotate(${frame * speed}deg)`,
        opacity,
      }}
    >
      {chars.map((char, i) => (
        <span
          key={i}
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            fontFamily: DISPLAY,
            fontSize: size,
            fontWeight: 900,
            fontStyle: 'italic',
            color,
            transform: `rotate(${i * step}deg) translateY(${-radius}px)`,
            transformOrigin: '0 0',
            lineHeight: 1,
          }}
        >
          {char}
        </span>
      ))}
    </div>
  );
};

export const SceneSpiral: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inSpring = spring({ frame, fps, config: SOFT });
  const plateIn = spring({ frame: frame - 8, fps, config: BOUNCE });

  return (
    <SceneShell duration={70} background={COLORS.white}>
      <AbsoluteFill style={fill()}>
        <div style={{ position: 'relative', width: 900, height: 900, transform: `scale(${0.8 + 0.2 * inSpring})` }}>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ring
              radius={400}
              size={56}
              text="MOSYENBOY·FOCUSONTHEGOODSTUFF·"
              speed={1.1}
              color={COLORS.ink}
              opacity={0.95}
              frame={frame}
            />
            <Ring
              radius={300}
              size={40}
              text="SUCOTONA·CONNAC·STAYSHARP·"
              speed={-1.7}
              color={COLORS.inkSoft}
              opacity={0.85}
              frame={frame}
            />
            <Ring
              radius={205}
              size={26}
              text="KINETICTYPOGRAPHY·2025·"
              speed={2.6}
              color={COLORS.ghost}
              opacity={1}
              frame={frame}
            />
          </div>

          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              transform: `translate(-50%, -50%) scale(${plateIn})`,
              background: COLORS.white,
              border: `2px solid ${COLORS.ink}`,
              borderRadius: 6,
              padding: '10px 18px',
              fontFamily: MONO,
              fontSize: 20,
              letterSpacing: '0.02em',
              color: COLORS.ink,
              whiteSpace: 'nowrap',
            }}
          >
            mosyen boy.
          </div>
        </div>
      </AbsoluteFill>
    </SceneShell>
  );
};

/* ------------------------------------------------------------------ *
 * 05 — "Anything" punched to the centre of the frame
 * ------------------------------------------------------------------ */
export const SceneAnythingBig: React.FC = () => {
  const frame = useCurrentFrame();
  const spread = interpolate(frame, [0, 54], [0, 0.06], { extrapolateRight: 'clamp' });

  return (
    <SceneShell duration={55} background={COLORS.paper}>
      <AbsoluteFill style={fill()}>
        <SplitText
          text="Anything"
          size={252}
          stagger={1.6}
          tracking={-0.05 + spread}
          config={{ damping: 200, mass: 0.35, stiffness: 210 }}
        />
      </AbsoluteFill>
    </SceneShell>
  );
};

/* ------------------------------------------------------------------ *
 * 06 — Korean "초점" with a keycap counter
 * ------------------------------------------------------------------ */
export const SceneKorean: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const left = spring({ frame, fps, config: SNAP });
  const right = spring({ frame: frame - 6, fps, config: SNAP });
  const cap = spring({ frame: frame - 16, fps, config: BOUNCE });

  return (
    <SceneShell duration={60} background={COLORS.paper}>
      <AbsoluteFill style={fill({ flexDirection: 'row', gap: 26 })}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div
            style={{
              fontFamily: DISPLAY,
              fontSize: 300,
              fontWeight: 900,
              color: COLORS.ink,
              lineHeight: 0.9,
              transform: `translateY(${(1 - left) * 90}px)`,
              opacity: Math.min(1, left * 2),
            }}
          >
            초
          </div>
          <div style={{ transform: `scale(${cap})`, opacity: Math.min(1, cap * 1.4), marginTop: -18 }}>
            <KeyCap size={96} label="TAB" />
          </div>
        </div>

        <div
          style={{
            fontFamily: DISPLAY,
            fontSize: 300,
            fontWeight: 900,
            color: COLORS.ink,
            lineHeight: 0.9,
            transform: `translateY(${(1 - right) * -90}px) rotate(${(1 - right) * -8}deg)`,
            opacity: Math.min(1, right * 2),
          }}
        >
          점
        </div>
      </AbsoluteFill>
    </SceneShell>
  );
};

/* ------------------------------------------------------------------ *
 * 07 — blue folder + file names sliding out of frame
 * ------------------------------------------------------------------ */
export const SceneFolder: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const folderIn = spring({ frame, fps, config: BOUNCE });
  const drift = interpolate(frame, [0, 59], [40, -40], { extrapolateRight: 'clamp' });

  const rows = ['호칭판', '작업물', '초점'];

  return (
    <SceneShell duration={60} background={COLORS.white}>
      <AbsoluteFill style={fill({ flexDirection: 'row', gap: 90, justifyContent: 'flex-start', paddingLeft: 190 })}>
        <div style={{ transform: `translateY(${(1 - folderIn) * 140}px) scale(${0.85 + 0.15 * folderIn})` }}>
          <Folder size={300} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {rows.map((row, i) => {
            const p = spring({ frame: frame - 10 - i * 5, fps, config: SNAP });
            return (
              <div
                key={row}
                style={{
                  fontFamily: DISPLAY,
                  fontSize: 104,
                  fontWeight: 800,
                  color: i === 0 ? COLORS.ink : COLORS.inkSoft,
                  transform: `translateX(${(1 - p) * 180 + drift * 0.4}px)`,
                  opacity: Math.min(1, p * 1.8),
                  borderBottom: i === 0 ? `3px solid ${COLORS.accent}` : 'none',
                  paddingBottom: 4,
                }}
              >
                {row}
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </SceneShell>
  );
};

/* ------------------------------------------------------------------ *
 * 08 — "focus" again, now with a plus sign and the "on." punctuation
 * ------------------------------------------------------------------ */
export const SceneFocusOn: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const wordIn = spring({ frame, fps, config: SNAP });
  const plus = spring({ frame: frame - 16, fps, config: BOUNCE });
  const onIn = spring({ frame: frame - 26, fps, config: SNAP });

  return (
    <SceneShell duration={60} background={COLORS.paper}>
      <AbsoluteFill style={fill({ alignItems: 'flex-start', paddingLeft: 140, justifyContent: 'center' })}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div
            style={{
              fontFamily: DISPLAY,
              fontSize: 210,
              fontWeight: 900,
              fontStyle: 'italic',
              letterSpacing: '-0.05em',
              color: COLORS.ink,
              transform: `translateX(${(1 - wordIn) * -120}px)`,
              opacity: Math.min(1, wordIn * 2),
            }}
          >
            focus
          </div>
          <div
            style={{
              fontFamily: DISPLAY,
              fontSize: 130,
              fontWeight: 400,
              color: COLORS.accent,
              transform: `scale(${plus}) rotate(${(1 - plus) * 90}deg)`,
              opacity: Math.min(1, plus * 1.5),
            }}
          >
            +
          </div>
        </div>

        <div
          style={{
            fontFamily: DISPLAY,
            fontSize: 132,
            fontWeight: 900,
            fontStyle: 'italic',
            color: COLORS.ink,
            marginLeft: 470,
            marginTop: -46,
            transform: `translateY(${(1 - onIn) * 70}px)`,
            opacity: Math.min(1, onIn * 2),
          }}
        >
          on.
        </div>
      </AbsoluteFill>
    </SceneShell>
  );
};

/* ------------------------------------------------------------------ *
 * 09 — outro credits
 * ------------------------------------------------------------------ */
export const SceneOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const handle = spring({ frame: frame - 22, fps, config: SOFT });
  const disk = spring({ frame: frame - 30, fps, config: BOUNCE });

  return (
    <SceneShell duration={60} background={COLORS.white}>
      <AbsoluteFill style={fill()}>
        <div
          style={{
            fontFamily: DISPLAY,
            fontSize: 92,
            fontWeight: 800,
            letterSpacing: '-0.03em',
            color: COLORS.ink,
            textAlign: 'center',
            lineHeight: 1.08,
            maxWidth: 1180,
          }}
        >
          <SplitText text="3D assets from" size={92} stagger={1.2} style={{ justifyContent: 'center' }} />
          <SplitText
            text="polyhaven & me"
            size={92}
            delay={8}
            stagger={1.2}
            style={{ justifyContent: 'center', marginTop: 10 }}
          />
        </div>

        <div
          style={{
            position: 'absolute',
            bottom: 128,
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            opacity: Math.min(1, handle * 1.6),
            transform: `translateY(${(1 - handle) * 40}px)`,
          }}
        >
          <div style={{ transform: `scale(${disk})` }}>
            <Disk size={34} />
          </div>
          <div
            style={{
              fontFamily: MONO,
              fontSize: 26,
              color: COLORS.inkSoft,
              letterSpacing: '0.02em',
            }}
          >
            @mosyenboy
          </div>
        </div>
      </AbsoluteFill>
    </SceneShell>
  );
};
