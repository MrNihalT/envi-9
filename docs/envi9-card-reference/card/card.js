/*
 * ENVI 9 Joker certificate card: reference renderer (plain JavaScript, no dependencies).
 *
 *   EnviCard.render(containerElement, card, options)
 *
 * card = {
 *   cardId:        string  // public, random card ID (from the API)
 *   styleSeed:     string  // seed for the pattern (from the API); falls back to cardId
 *   playerName:    string
 *   college:       string
 *   score:         number
 *   issuedRank:    number | null   // rank when the card was issued (1–3), or null
 *   submittedAtIst: string         // e.g. "24 Dec 2026, 3:45 pm IST"
 * }
 * options = {
 *   logoUrl, wordmarkUrl,   // brand images
 *   verifyBaseUrl,          // e.g. "envifest.in/card/"
 *   status: "verified" | "mismatch" | "notfound"   // optional overlay state
 * }
 *
 * The same seed always draws the same rings, colours, speeds and suit.
 * All user text is escaped before it is inserted.
 */
(function (global) {
	"use strict";

	function esc(value) {
		return String(value)
			.replace(/&/g, "&amp;")
			.replace(/</g, "&lt;")
			.replace(/>/g, "&gt;")
			.replace(/"/g, "&quot;")
			.replace(/'/g, "&#39;");
	}

	// FNV-1a hash of the seed, then mulberry32: a small, deterministic PRNG.
	function rng(seed) {
		let h = 2166136261;
		for (let i = 0; i < seed.length; i++) {
			h ^= seed.charCodeAt(i);
			h = Math.imul(h, 16777619);
		}
		let a = h >>> 0;
		return function () {
			a = (a + 0x6d2b79f5) | 0;
			let t = Math.imul(a ^ (a >>> 15), 1 | a);
			t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
			return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
		};
	}

	// One guilloché band: `lines` closed curves r(θ) = R0 + A·sin(nθ+φ) + B·sin(mθ−2φ).
	function band(cx, cy, R0, A, n, B, m, lines, phase) {
		const out = [];
		for (let i = 0; i < lines; i++) {
			const ph = phase + (i * 2 * Math.PI) / lines / n;
			let d = "";
			for (let s = 0; s <= 360; s += 2) {
				const th = (s * Math.PI) / 180;
				const r = R0 + A * Math.sin(n * th + ph) + B * Math.sin(m * th - 2 * ph);
				d +=
					(s ? "L" : "M") +
					(cx + r * Math.cos(th)).toFixed(1) +
					" " +
					(cy + r * Math.sin(th)).toFixed(1);
			}
			out.push(d);
		}
		return out;
	}

	// `count` rings between rMin and rMax; every property comes from the seed.
	function rings(r, cx, cy, rMin, rMax, count, lMin, lMax) {
		const out = [];
		const width = (rMax - rMin) / count;
		for (let j = 0; j < count; j++) {
			const n = 3 + Math.floor(r() * 15);
			const m = n * (1 + Math.floor(r() * 3)) + 1;
			const B = 1 + r() * 4;
			const R0 = rMin + width * (j + 0.5);
			const room = Math.min(R0 - rMin, rMax - R0) - B;
			const A = Math.max(2, Math.min(room, width * (0.3 + r() * 0.6)));
			const lines = 6 + Math.floor(r() * 16);
			const color =
				"hsl(" +
				Math.floor(r() * 360) +
				" " +
				(55 + Math.floor(r() * 30)) +
				"% " +
				(lMin + Math.floor(r() * (lMax - lMin))) +
				"%)";
			const strokeWidth = (0.5 + r() * 0.5).toFixed(2);
			const paths = band(cx, cy, R0, A, n, B, m, lines, r() * 6.28);
			const duration = 10 + r() * 22; // seconds per clockwise turn
			const delay = -r() * duration; // start part-way through the turn
			out.push({ color, strokeWidth, paths, duration, delay });
		}
		return out;
	}

	// Illustrative QR-like grid. Replace with a real QR library in production.
	function fakeQr(r) {
		const F = [
			[0, 0],
			[18, 0],
			[0, 18],
		];
		const cells = [];
		for (let y = 0; y < 25; y++) {
			for (let x = 0; x < 25; x++) {
				let on = false;
				let zone = false;
				for (const [fx, fy] of F) {
					const dx = x - fx;
					const dy = y - fy;
					if (dx >= -1 && dx <= 7 && dy >= -1 && dy <= 7) zone = true;
					if (dx >= 0 && dx < 7 && dy >= 0 && dy < 7)
						on = Math.max(Math.abs(dx - 3), Math.abs(dy - 3)) !== 2;
				}
				if (!zone) on = r() < 0.48;
				if (on) cells.push([x, y]);
			}
		}
		return cells;
	}

	function style(seed) {
		const r = rng(seed);
		const suits = ["♠", "♥", "♦", "♣"];
		const suitIndex = Math.floor(r() * 4);
		const front = rings(r, 150, 150, 78, 148, 1 + Math.floor(r() * 4), 32, 42);
		const back = rings(r, 179, 257, 102, 178, 2 + Math.floor(r() * 4), 58, 72);
		const qr = fakeQr(r);
		return {
			suit: suits[suitIndex],
			suitColor: suitIndex === 1 || suitIndex === 2 ? "#c8102e" : "#111114",
			front,
			back,
			qr,
		};
	}

	function ringLayers(list, size, viewBox, origin, opacity) {
		return list
			.map(
				(ring) =>
					'<div class="ec-ring" style="transform-origin:' +
					origin +
					";animation-duration:" +
					ring.duration.toFixed(1) +
					"s;animation-delay:" +
					ring.delay.toFixed(1) +
					's">' +
					'<svg width="' +
					size[0] +
					'" height="' +
					size[1] +
					'" viewBox="' +
					viewBox +
					'" aria-hidden="true">' +
					ring.paths
						.map(
							(d) =>
								'<path d="' +
								d +
								'" fill="none" stroke="' +
								ring.color +
								'" stroke-width="' +
								ring.strokeWidth +
								'" opacity="' +
								opacity +
								'"/>',
						)
						.join("") +
					"</svg></div>",
			)
			.join("");
	}

	function corner(s, extraClass) {
		return (
			'<div class="ec-corner ' +
			extraClass +
			'" style="color:' +
			s.suitColor +
			'">' +
			["J", "O", "K", "E", "R"].map((c) => "<span>" + c + "</span>").join("") +
			'<span class="ec-suit">' +
			s.suit +
			"</span></div>"
		);
	}

	function shortCode(cardId) {
		const clean = String(cardId)
			.replace(/[^A-Za-z0-9]/g, "")
			.toUpperCase();
		return "ENVI-" + clean.slice(0, 4) + "-" + clean.slice(4, 8);
	}

	function render(container, card, options) {
		const o = Object.assign(
			{ verifyBaseUrl: "envifest.in/card/", status: "verified" },
			options || {},
		);
		const s = style(String(card.styleSeed || card.cardId));
		const code = shortCode(card.cardId);
		const score = Number(card.score).toLocaleString("en-IN");
		const rank = card.issuedRank;
		const ribbon = rank
			? '<div class="ec-ribbon">Rank ' + esc(rank) + " · Top three</div>"
			: '<div class="ec-ribbon ec-ribbon--plain">Verified player</div>';
		const voidStamp = o.status === "notfound" ? '<div class="ec-void">NOT FOUND</div>' : "";
		const dim = o.status === "notfound" ? " ec-dim" : "";
		const qr = s.qr
			.map(([x, y]) => '<rect x="' + x + '" y="' + y + '" width="1" height="1"/>')
			.join("");

		container.innerHTML =
			'<button type="button" class="ec-stage" aria-label="Flip the card"><div class="ec-flip">' +
			// FRONT
			'<div class="ec-face ec-front"><div class="ec-inner' +
			dim +
			'">' +
			corner(s, "ec-tl") +
			corner(s, "ec-br") +
			'<div class="ec-head"><img src="' +
			esc(o.wordmarkUrl) +
			'" alt="ENVI Nine"><span>Certificate of Verification</span></div>' +
			'<div class="ec-art"><div class="ec-rings">' +
			ringLayers(s.front, [236, 236], "0 0 300 300", "118px 118px", 0.85) +
			'</div><svg class="ec-disk" width="236" height="236" viewBox="0 0 300 300" role="img" aria-label="Score ' +
			esc(score) +
			' points">' +
			'<circle cx="150" cy="150" r="74" fill="#f6f6f2" stroke="#111114" stroke-width="1.4"/>' +
			'<circle cx="150" cy="150" r="68" fill="none" stroke="' +
			s.front[0].color +
			'" stroke-width="1" stroke-dasharray="2 3"/>' +
			'<text x="150" y="168" text-anchor="middle" class="ec-score">' +
			esc(score) +
			"</text>" +
			'<text x="150" y="188" text-anchor="middle" class="ec-points">POINTS</text></svg>' +
			'<img class="ec-logo-small" src="' +
			esc(o.logoUrl) +
			'" alt=""></div>' +
			ribbon +
			'<div class="ec-who"><span class="ec-name">' +
			esc(card.playerName) +
			'</span><span class="ec-college">' +
			esc(card.college) +
			"</span></div>" +
			'<div class="ec-foot"><svg class="ec-qr" width="62" height="62" viewBox="-1 -1 27 27" shape-rendering="crispEdges" aria-hidden="true">' +
			qr +
			"</svg>" +
			'<div><span class="ec-code">' +
			esc(code) +
			'</span><span class="ec-date">' +
			esc(card.submittedAtIst) +
			"</span>" +
			'<span class="ec-url">' +
			esc(o.verifyBaseUrl + card.cardId) +
			"</span></div></div>" +
			voidStamp +
			"</div></div>" +
			// BACK
			'<div class="ec-face ec-back"><div class="ec-inner-back">' +
			'<div class="ec-rings">' +
			ringLayers(s.back, [358, 514], "0 0 358 514", "179px 257px", 0.8) +
			"</div>" +
			'<svg class="ec-back-disk" width="358" height="514" viewBox="0 0 358 514" aria-hidden="true"><circle cx="179" cy="257" r="98" fill="#111114" stroke="#b6f24a" stroke-width="2"/></svg>' +
			'<div class="ec-back-word"><div><img src="' +
			esc(o.wordmarkUrl) +
			'" alt="ENVI Nine"></div></div>' +
			'<img class="ec-back-logo" src="' +
			esc(o.logoUrl) +
			'" alt="ENVI 9 logo">' +
			'<span class="ec-back-suit">' +
			s.suit +
			'</span><span class="ec-back-code">' +
			esc(code) +
			"</span>" +
			"</div></div>" +
			"</div></button>";

		const stage = container.querySelector(".ec-stage");
		stage.addEventListener("click", () => stage.classList.toggle("is-flipped"));
		return { flip: () => stage.classList.toggle("is-flipped") };
	}

	global.EnviCard = { render, style, shortCode };
})(window);
