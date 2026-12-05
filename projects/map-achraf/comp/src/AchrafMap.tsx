import {useEffect, useRef, useState} from 'react';
import {
	AbsoluteFill,
	Easing,
	interpolate,
	spring,
	staticFile,
	useCurrentFrame,
	useDelayRender,
	useVideoConfig,
} from 'remotion';
import * as maplibregl from 'maplibre-gl';
import type {Map as MlMap, StyleSpecification} from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

// Achraf Academy, Casablanca: 33°33'53.6"N 7°32'41.1"W (from the shared Google Maps link)
const TARGET: [number, number] = [-7.544750, 33.564889];
const START_CENTER: [number, number] = [-6.6, 31.2]; // Morocco overview
// The map renders at half size with pixelRatio 2, scaled up 2x: lines and labels read at reel size.
const UI = 2;
const Z0 = 4.0;
const Z1 = 15.3;

// brand tokens (brand/tokens.css)
const C = {
	ground: '#0E0D0C',
	text: '#F5F3EE',
	text2: '#A9A6A0',
	accent: '#FFC400',
	ink: '#0B0B0C',
};

const ZOOM_START = 14;
const ZOOM_END = 150;
const PIN_AT = 146;
const CARD_AT = 160;

const zoomProgress = (frame: number) =>
	interpolate(frame, [ZOOM_START, ZOOM_END], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: Easing.bezier(0.45, 0, 0.3, 1),
	});

/** Camera for a frame. The target keeps a constant screen offset while zooming, and that offset
 * shrinks to zero with progress, so the academy stays in view the whole time. */
const cameraAt = (frame: number, durationInFrames: number) => {
	const p = zoomProgress(frame);
	const hold = interpolate(frame, [ZOOM_END, durationInFrames - 1], [0, 0.35], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	const zoom = Z0 + (Z1 - Z0) * p + hold;
	const t = maplibregl.MercatorCoordinate.fromLngLat(TARGET);
	const s = maplibregl.MercatorCoordinate.fromLngLat(START_CENTER);
	const k = Math.pow(2, -(zoom - Z0)) * (1 - p);
	const c = new maplibregl.MercatorCoordinate(t.x + (s.x - t.x) * k, t.y + (s.y - t.y) * k);
	return {center: c.toLngLat(), zoom};
};

/** Dark OpenFreeMap style, with labels in Latin script only (Arabic map labels need the RTL plugin). */
// Remotion's Chrome bypasses the network proxy, so every map request goes through tile-relay.mjs.
const RELAY = 'http://127.0.0.1:8787/';
const viaRelay = (url: string) => (url.startsWith('https://') ? RELAY + url.slice(8) : url);

const loadStyle = async (): Promise<StyleSpecification> => {
	const res = await fetch(viaRelay('https://tiles.openfreemap.org/styles/dark'));
	const style = (await res.json()) as StyleSpecification;
	for (const layer of style.layers) {
		if (layer.type === 'symbol' && layer.layout && 'text-field' in layer.layout) {
			const tf = JSON.stringify(layer.layout['text-field']);
			if (tf.includes('name')) {
				layer.layout['text-field'] = [
					'coalesce',
					['get', 'name:latin'],
					['get', 'name_en'],
					['get', 'name'],
				];
			}
		}
	}
	return style;
};

const fontFaces = `
@font-face{font-family:Alexandria;font-weight:900;src:url(${staticFile('fonts/alexandria-arabic-900-normal.woff2')}) format('woff2');unicode-range:U+0600-06FF,U+FB50-FEFF;}
@font-face{font-family:Alexandria;font-weight:900;src:url(${staticFile('fonts/alexandria-latin-900-normal.woff2')}) format('woff2');unicode-range:U+0000-00FF,U+2000-206F;}
@font-face{font-family:Alexandria;font-weight:600;src:url(${staticFile('fonts/alexandria-arabic-600-normal.woff2')}) format('woff2');unicode-range:U+0600-06FF,U+FB50-FEFF;}
@font-face{font-family:Alexandria;font-weight:600;src:url(${staticFile('fonts/alexandria-latin-600-normal.woff2')}) format('woff2');unicode-range:U+0000-00FF,U+2000-206F;}
`;

const Pin = ({x, y, frame, fps}: {x: number; y: number; frame: number; fps: number}) => {
	const f = frame - PIN_AT;
	if (f < 0) return null;
	const drop = spring({frame: f, fps, config: {damping: 13, stiffness: 160}});
	const dy = interpolate(drop, [0, 1], [-260, 0]);
	const sc = interpolate(drop, [0, 1], [0.6, 1]);
	const rings = [0, 22].map((delay) => {
		const rf = (f - 8 - delay) % 44;
		if (f - 8 - delay < 0) return null;
		const r = interpolate(rf, [0, 44], [10, 150]);
		const o = interpolate(rf, [0, 44], [0.7, 0]);
		return (
			<div
				key={delay}
				style={{
					position: 'absolute',
					left: x - r,
					top: y - r * 0.45,
					width: r * 2,
					height: r * 0.9,
					borderRadius: '50%',
					border: `4px solid ${C.accent}`,
					opacity: o,
				}}
			/>
		);
	});
	return (
		<>
			{rings}
			<div
				style={{
					position: 'absolute',
					left: x - 14,
					top: y - 6,
					width: 28,
					height: 12,
					borderRadius: '50%',
					background: 'rgba(0,0,0,0.55)',
					filter: 'blur(3px)',
					opacity: drop,
				}}
			/>
			<svg
				width={96}
				height={128}
				viewBox="0 0 48 64"
				style={{
					position: 'absolute',
					left: x - 48,
					top: y - 128 + dy,
					transform: `scale(${sc})`,
					transformOrigin: '50% 100%',
					filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.6))',
				}}
			>
				<path
					d="M24 2C12 2 3 11 3 23c0 15 21 37 21 37s21-22 21-37C45 11 36 2 24 2z"
					fill={C.accent}
					stroke={C.ink}
					strokeWidth={2}
				/>
				<circle cx={24} cy={23} r={8} fill={C.ink} />
			</svg>
		</>
	);
};

const Card = ({frame, fps}: {frame: number; fps: number}) => {
	const f = frame - CARD_AT;
	if (f < 0) return null;
	const rise = spring({frame: f, fps, config: {damping: 18, stiffness: 140}});
	const marker = interpolate(f, [4, 16], [0, 100], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: Easing.out(Easing.exp),
	});
	const sub = interpolate(f, [10, 22], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<div
			style={{
				position: 'absolute',
				left: 0,
				right: 0,
				top: 1260,
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'center',
				transform: `translateY(${(1 - rise) * 80}px)`,
				opacity: rise,
				filter: `blur(${(1 - rise) * 8}px)`,
			}}
		>
			<div style={{position: 'relative', padding: '10px 34px'}}>
				<div
					style={{
						position: 'absolute',
						inset: 0,
						background: C.accent,
						borderRadius: 10,
						clipPath: `inset(0 0 0 ${100 - marker}%)`,
					}}
				/>
				<div
					dir="ltr"
					style={{
						position: 'relative',
						fontFamily: 'Alexandria',
						fontWeight: 900,
						fontSize: 96,
						color: C.ink,
						lineHeight: 1.2,
					}}
				>
					Achraf Academy
				</div>
			</div>
			<div
				dir="rtl"
				style={{
					marginTop: 26,
					fontFamily: 'Alexandria',
					fontWeight: 600,
					fontSize: 54,
					color: C.text,
					opacity: sub,
					textShadow: '0 0 2px rgba(5,5,5,0.95), 0 2px 6px rgba(0,0,0,0.55)',
				}}
			>
				الدار البيضاء
			</div>
		</div>
	);
};

export const AchrafMap = () => {
	const containerRef = useRef<HTMLDivElement>(null);
	const frame = useCurrentFrame();
	const {fps, width, height, durationInFrames} = useVideoConfig();
	const {delayRender, continueRender} = useDelayRender();
	const [map, setMap] = useState<MlMap | null>(null);
	const [pinXY, setPinXY] = useState<{x: number; y: number}>({x: width / 2, y: height / 2});
	const [loadingHandle] = useState(() => delayRender('Loading MapLibre map'));

	useEffect(() => {
		if (!containerRef.current) return;
		let cancelled = false;
		maplibregl.setWorkerUrl(
			URL.createObjectURL(
				new Blob(
					[`import "${new URL(staticFile('maplibre/maplibre-gl-worker.mjs'), window.location.href).href}";`],
					{type: 'text/javascript'},
				),
			),
		);
		loadStyle().then((style) => {
			if (cancelled || !containerRef.current) return;
			const cam = cameraAt(0, durationInFrames);
			const m = new maplibregl.Map({
				container: containerRef.current,
				style,
				center: cam.center,
				zoom: cam.zoom,
				interactive: false,
				attributionControl: false,
				fadeDuration: 0,
				pixelRatio: UI,
				transformRequest: (url) => ({url: viaRelay(url)}),
				canvasContextAttributes: {preserveDrawingBuffer: true},
			});
			m.on('load', () => {
				m.jumpTo(cam);
				m.once('idle', () => {
					setMap(m);
					continueRender(loadingHandle);
				});
			});
		});
		return () => {
			cancelled = true;
		};
	}, [continueRender, durationInFrames, loadingHandle]);

	useEffect(() => {
		if (!map) return;
		const handle = delayRender('Rendering MapLibre frame');
		map.jumpTo(cameraAt(frame, durationInFrames));
		const p = map.project(TARGET);
		setPinXY({x: p.x * UI, y: p.y * UI});
		map.once('idle', () => continueRender(handle));
		map.triggerRepaint();
	}, [continueRender, delayRender, durationInFrames, frame, map]);

	const fadeIn = interpolate(frame, [0, 6], [0.25, 1], {extrapolateRight: 'clamp'});

	return (
		<AbsoluteFill style={{backgroundColor: C.ground}}>
			<style>{fontFaces}</style>
			<div
				ref={containerRef}
				style={{
					position: 'absolute',
					width: width / UI,
					height: height / UI,
					transform: `scale(${UI})`,
					transformOrigin: '0 0',
					opacity: fadeIn,
					filter: 'brightness(1.9) contrast(1.15)',
				}}
			/>
			{/* vignette: darker top and bottom, as in the studio look */}
			<AbsoluteFill
				style={{
					background:
						'linear-gradient(180deg, rgba(14,13,12,0.75) 0%, rgba(14,13,12,0) 22%, rgba(14,13,12,0) 58%, rgba(14,13,12,0.85) 100%)',
				}}
			/>
			<Pin x={pinXY.x} y={pinXY.y} frame={frame} fps={fps} />
			<Card frame={frame} fps={fps} />
			<div
				dir="ltr"
				style={{
					position: 'absolute',
					bottom: 24,
					right: 28,
					fontFamily: 'sans-serif',
					fontSize: 18,
					color: C.text2,
					opacity: 0.7,
				}}
			>
				© OpenFreeMap © OpenMapTiles © OpenStreetMap contributors
			</div>
		</AbsoluteFill>
	);
};
