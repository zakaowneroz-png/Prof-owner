import * as turf from '@turf/turf';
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
import type {GeoJSONSource, Map as MlMap, StyleSpecification} from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

// Achraf Academy, Casablanca: 33°33'53.6"N 7°32'41.1"W (from the shared Google Maps link)
const TARGET: [number, number] = [-7.54475, 33.564889];
const GLOBE_CENTER: [number, number] = [-14, 26]; // Atlantic / North Africa
const UI = 2; // map renders at half size with pixelRatio 2, scaled 2x

// Achraf Academy colors, sampled from their logo (Google Maps photo): navy, golden yellow, white.
export const BRAND = {
	blue: '#37435B', // logo navy
	blueLight: '#6B7FA6', // lighter navy for the beam
	blueDeep: '#252E40',
	yellow: '#F7CE76', // logo underline yellow
	white: '#FFFFFF',
	text2: '#D5DBE6',
};

const SPACE = '#050B18';

const ease = Easing.bezier(0.45, 0, 0.3, 1);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// timeline (30 fps, 240 frames = 8 s)
const DIVE_START = 34;
const DIVE_END = 165;
const PIN_AT = 158;
const BEAM_AT = 150;
const CARD_AT = 172;

const Z_GLOBE = 1.3; // at map pixel size (UI = 2)
const Z_END = 16.6;

const cameraAt = (frame: number, duration: number) => {
	const p = interpolate(frame, [DIVE_START, DIVE_END], [0, 1], {
		...clamp,
		easing: Easing.bezier(0.6, 0, 0.3, 1),
	});
	const zoom = Z_GLOBE + (Z_END - Z_GLOBE) * p;
	// target keeps a constant screen offset while zooming; offset shrinks to zero with progress
	const t = maplibregl.MercatorCoordinate.fromLngLat(TARGET);
	const s = maplibregl.MercatorCoordinate.fromLngLat(GLOBE_CENTER);
	const k = Math.pow(2, -(zoom - Z_GLOBE)) * (1 - p);
	const c = new maplibregl.MercatorCoordinate(t.x + (s.x - t.x) * k, t.y + (s.y - t.y) * k);
	const pitch = interpolate(frame, [95, DIVE_END + 10], [0, 62], {...clamp, easing: ease});
	// slow continuous orbit, a little faster during the dive
	const bearing = interpolate(frame, [0, DIVE_END, duration - 1], [-8, 28, 52], {
		...clamp,
		easing: Easing.inOut(Easing.sin),
	});
	const settle = interpolate(frame, [DIVE_END, duration - 1], [0, 0.25], clamp);
	return {center: c.toLngLat(), zoom: zoom + settle, pitch, bearing};
};

const buildStyle = (): StyleSpecification => ({
	version: 8,
	projection: {type: 'globe'},
	sky: {
		'sky-color': '#0B2A5E',
		'horizon-color': '#6FA8FF',
		'fog-color': '#9CC3FF',
		'sky-horizon-blend': 0.6,
		'horizon-fog-blend': 0.6,
		'fog-ground-blend': 0.92,
		'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 1, 6, 0.6, 10, 0],
	},
	sources: {
		satellite: {
			type: 'raster',
			tiles: [
				'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
			],
			tileSize: 256,
			maxzoom: 19,
		},
		openmaptiles: {type: 'vector', url: 'https://tiles.openfreemap.org/planet'},
	},
	layers: [
		{id: 'space', type: 'background', paint: {'background-color': SPACE}},
		{
			id: 'satellite',
			type: 'raster',
			source: 'satellite',
			paint: {'raster-fade-duration': 0, 'raster-saturation': 0.1, 'raster-contrast': 0.08},
		},
		{
			id: 'buildings-3d',
			type: 'fill-extrusion',
			source: 'openmaptiles',
			'source-layer': 'building',
			minzoom: 14,
			paint: {
				'fill-extrusion-color': '#F2F6FC',
				'fill-extrusion-opacity': 0,
				'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 9],
				'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
				'fill-extrusion-vertical-gradient': true,
			},
		},
	],
});

// 3D graphics at the academy: a pulse ring on the ground and a light beam rising from it
const ring = (radiusM: number) => turf.circle(TARGET, radiusM / 1000, {steps: 64});
const ringBand = (radiusM: number) =>
	turf.difference(turf.featureCollection([ring(radiusM), ring(Math.max(0.5, radiusM - 5))]))!;

const fontFaces = `
@font-face{font-family:Alexandria;font-weight:900;src:url(${staticFile('fonts/alexandria-arabic-900-normal.woff2')}) format('woff2');unicode-range:U+0600-06FF,U+FB50-FEFF;}
@font-face{font-family:Alexandria;font-weight:900;src:url(${staticFile('fonts/alexandria-latin-900-normal.woff2')}) format('woff2');unicode-range:U+0000-00FF,U+2000-206F;}
@font-face{font-family:Alexandria;font-weight:600;src:url(${staticFile('fonts/alexandria-arabic-600-normal.woff2')}) format('woff2');unicode-range:U+0600-06FF,U+FB50-FEFF;}
@font-face{font-family:Alexandria;font-weight:600;src:url(${staticFile('fonts/alexandria-latin-600-normal.woff2')}) format('woff2');unicode-range:U+0000-00FF,U+2000-206F;}
`;

const RELAY = 'http://127.0.0.1:8787/';
const viaRelay = (url: string) => (url.startsWith('https://') ? RELAY + url.slice(8) : url);

const Pin = ({x, y, frame, fps}: {x: number; y: number; frame: number; fps: number}) => {
	const f = frame - PIN_AT;
	if (f < 0) return null;
	const drop = spring({frame: f, fps, config: {damping: 12, stiffness: 150}});
	const dy = interpolate(drop, [0, 1], [-320, 0]);
	const bob = f > 30 ? Math.sin((f - 30) / 9) * 6 : 0;
	return (
		<svg
			width={120}
			height={160}
			viewBox="0 0 48 64"
			style={{
				position: 'absolute',
				left: x - 60,
				top: y - 156 + dy + bob, // tip on the academy; the beam rises behind it
				opacity: drop,
				filter: 'drop-shadow(0 10px 14px rgba(0,0,0,0.55))',
			}}
		>
			<defs>
				<linearGradient id="pinG" x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" stopColor={BRAND.blueLight} />
					<stop offset="1" stopColor={BRAND.blueDeep} />
				</linearGradient>
			</defs>
			<path
				d="M24 2C12 2 3 11 3 23c0 15 21 37 21 37s21-22 21-37C45 11 36 2 24 2z"
				fill="url(#pinG)"
				stroke={BRAND.white}
				strokeWidth={2.5}
			/>
			<circle cx={24} cy={23} r={8.5} fill={BRAND.white} />
			<circle cx={24} cy={23} r={4.5} fill={BRAND.yellow} />
		</svg>
	);
};

const Card = ({frame, fps}: {frame: number; fps: number}) => {
	const f = frame - CARD_AT;
	if (f < 0) return null;
	const rise = spring({frame: f, fps, config: {damping: 16, stiffness: 120}});
	const tilt = interpolate(rise, [0, 1], [55, 0]);
	const sub = interpolate(f, [10, 24], [0, 1], clamp);
	const bar = interpolate(f, [6, 20], [0, 1], {...clamp, easing: Easing.out(Easing.exp)});
	return (
		<div
			style={{
				position: 'absolute',
				left: 0,
				right: 0,
				top: 1290,
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'center',
				perspective: 1200,
			}}
		>
			<div
				style={{
					transform: `rotateX(${tilt}deg) translateY(${(1 - rise) * 90}px)`,
					transformOrigin: '50% 100%',
					opacity: rise,
					padding: '22px 46px 26px',
					borderRadius: 28,
					background: `linear-gradient(160deg, #46546F 0%, ${BRAND.blue} 50%, ${BRAND.blueDeep} 100%)`,
					boxShadow: `0 24px 60px rgba(0,0,0,0.5), inset 0 2px 0 rgba(255,255,255,0.35), 0 0 0 3px rgba(255,255,255,0.18)`,
					display: 'flex',
					flexDirection: 'column',
					alignItems: 'center',
				}}
			>
				<div
					dir="ltr"
					style={{
						fontFamily: 'Alexandria',
						fontWeight: 900,
						fontSize: 92,
						color: BRAND.white,
						lineHeight: 1.15,
						textShadow: '0 3px 0 rgba(20,26,38,0.6)',
						position: 'relative',
						zIndex: 1,
					}}
				>
					Achraf Academy
				</div>
				<div
					style={{
						alignSelf: 'stretch',
						height: 26,
						marginTop: -30,
						background: BRAND.yellow,
						transform: `scaleX(${bar})`,
						transformOrigin: '0 50%',
					}}
				/>
				<div
					dir="ltr"
					style={{
						marginTop: 14,
						fontFamily: 'Alexandria',
						fontWeight: 600,
						fontSize: 30,
						letterSpacing: 3,
						color: BRAND.white,
						opacity: sub,
					}}
				>
					THE BEST WAY TO EXCELLENCE
				</div>
				<div
					dir="rtl"
					style={{
						marginTop: 10,
						fontFamily: 'Alexandria',
						fontWeight: 600,
						fontSize: 46,
						color: BRAND.text2,
						opacity: sub,
					}}
				>
					الدار البيضاء
				</div>
			</div>
		</div>
	);
};

export const AchrafMap3D = () => {
	const containerRef = useRef<HTMLDivElement>(null);
	const frame = useCurrentFrame();
	const {fps, width, height, durationInFrames} = useVideoConfig();
	const {delayRender, continueRender} = useDelayRender();
	const [map, setMap] = useState<MlMap | null>(null);
	const [pinXY, setPinXY] = useState({x: width / 2, y: height / 2});
	const [loadingHandle] = useState(() => delayRender('Loading MapLibre map'));

	useEffect(() => {
		if (!containerRef.current) return;
		maplibregl.setWorkerUrl(
			URL.createObjectURL(
				new Blob(
					[`import "${new URL(staticFile('maplibre/maplibre-gl-worker.mjs'), window.location.href).href}";`],
					{type: 'text/javascript'},
				),
			),
		);
		const cam = cameraAt(0, durationInFrames);
		const m = new maplibregl.Map({
			container: containerRef.current,
			style: buildStyle(),
			...cam,
			maxPitch: 75,
			interactive: false,
			attributionControl: false,
			fadeDuration: 0,
			pixelRatio: UI,
			transformRequest: (url) => ({url: viaRelay(url)}),
			canvasContextAttributes: {preserveDrawingBuffer: true},
		});
		m.on('load', () => {
			m.addSource('pulse', {type: 'geojson', data: ringBand(10)});
			m.addLayer({
				id: 'pulse',
				type: 'fill',
				source: 'pulse',
				paint: {'fill-color': BRAND.yellow, 'fill-opacity': 0},
			});
			m.addSource('beam', {type: 'geojson', data: ring(7)});
			m.addLayer({
				id: 'beam',
				type: 'fill-extrusion',
				source: 'beam',
				paint: {
					'fill-extrusion-color': BRAND.blueLight,
					'fill-extrusion-height': 0,
					'fill-extrusion-opacity': 0.6,
				},
			});
			m.jumpTo(cam);
			m.once('idle', () => {
				setMap(m);
				continueRender(loadingHandle);
			});
		});
	}, [continueRender, durationInFrames, loadingHandle]);

	useEffect(() => {
		if (!map) return;
		const handle = delayRender('Rendering MapLibre frame');
		map.jumpTo(cameraAt(frame, durationInFrames));

		// buildings rise as the camera tilts
		const grow = interpolate(frame, [110, DIVE_END + 5], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
		map.setPaintProperty('buildings-3d', 'fill-extrusion-opacity', 0.7 * Math.min(1, grow * 3));
		map.setPaintProperty('buildings-3d', 'fill-extrusion-height', [
			'*',
			grow,
			['coalesce', ['get', 'render_height'], 9],
		]);

		// beam grows up from the academy
		const beam = interpolate(frame, [BEAM_AT, BEAM_AT + 24], [0, 1], {...clamp, easing: Easing.out(Easing.exp)});
		map.setPaintProperty('beam', 'fill-extrusion-height', 110 * beam);
		map.setPaintProperty('beam', 'fill-extrusion-opacity', beam > 0 ? 0.6 : 0);

		// pulse ring on the ground
		const pf = frame - BEAM_AT;
		if (pf >= 0) {
			const cycle = (pf % 36) / 36;
			(map.getSource('pulse') as GeoJSONSource).setData(ringBand(12 + cycle * 70));
			map.setPaintProperty('pulse', 'fill-opacity', 0.9 * (1 - cycle));
		}

		const p = map.project(TARGET);
		setPinXY({x: p.x * UI, y: p.y * UI});
		map.once('idle', () => continueRender(handle));
		map.triggerRepaint();
	}, [continueRender, delayRender, durationInFrames, frame, map]);

	const fadeIn = interpolate(frame, [0, 8], [0.35, 1], clamp);

	return (
		<AbsoluteFill style={{backgroundColor: SPACE}}>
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
				}}
			/>
			<AbsoluteFill
				style={{
					background:
						'linear-gradient(180deg, rgba(5,11,24,0.55) 0%, rgba(5,11,24,0) 18%, rgba(5,11,24,0) 62%, rgba(5,11,24,0.8) 100%)',
				}}
			/>
			<Pin x={pinXY.x} y={pinXY.y} frame={frame} fps={fps} />
			<Card frame={frame} fps={fps} />
			<div
				dir="ltr"
				style={{
					position: 'absolute',
					bottom: 22,
					right: 26,
					fontFamily: 'sans-serif',
					fontSize: 17,
					color: BRAND.text2,
					opacity: 0.75,
				}}
			>
				Imagery © Esri, Maxar, Earthstar Geographics · © OpenMapTiles © OpenStreetMap contributors
			</div>
		</AbsoluteFill>
	);
};
