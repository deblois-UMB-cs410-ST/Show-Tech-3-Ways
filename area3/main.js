/**
* @type HTMLSectionElement
* container for questions
*/
const question_section = document.getElementById("question_section");
// random int
const rint = (max, min = 0) => Math.floor(Math.random() * (max - min) + min);
// lerp
const lerp = (a, b, t) => a + (b - a) * t;

// loaded
document.addEventListener("DOMContentLoaded", init);

// factory for turning question data into HTML elements ready to be rendered to the page
function question_to_html(question) {
	// question elements
	const qindex = question_section.querySelectorAll("div.question_div").length;
	const question_div = document.createElement("div");
	const prompt_div = document.createElement("div");
	const prompt_text = document.createElement("span");
	const result = document.createElement("output");
	const answers_div = document.createElement("div");
	const submit = document.createElement("button");
	const name = `question_${qindex}`;

	question_div.classList.add("question_div");
	answers_div.classList.add("answers_div");

	prompt_div.append(prompt_text);
	prompt_div.append(result);
	prompt_text.innerText = question.prompt;
	submit.innerText = "Submit Answer";

	// submit button code
	submit.addEventListener("click", _ => {
		const selected = answers_div.querySelector(
			`input[name="${name}"]:checked`
		);

		const correct = selected && question.answer(selected.value);

		quiz.grade += Number(correct) * 2 - 1;
		quiz.cursor_reward = quiz.grade === quiz.questions.length;
		// document.documentElement.classList.toggle("cursor", quiz.cursor_reward);
		if (quiz.cursor_reward) console.log("Cursor Unlocked");

		while (result.firstElementChild) result.removeChild(result.firstElementChild);
		const o1 = document.createElement("span");
		// const o2 = document.createElement("span");

		o1.innerText = correct ? "Correct" : "Incorrect";
		// o2.innerText = `${correct ? "✅" : "❌"}`;
		result.append(o1);
		// result.append(o2);
	});

	question_div.append(prompt_div);

	// mix up the order of the answers and present the user with the questions
	for (const [index, answer] of Object.entries(question.answers.map(e => e).sort(_ => rint(2) > 0))) {
		const label = document.createElement("label");
		const input = document.createElement("input");

		input.type = "radio";
		input.id = `question_${qindex}_${index}`;
		input.value = answer;
		input.name = name;

		label.innerText = answer;
		label.for = input.id;

		answers_div.append(input);
		answers_div.append(label);
	}

	question_div.append(answers_div);

	question_div.append(submit);

	question_section.append(question_div);
}

// init load questions from json file
async function init() {
	const qdata = await fetch("./quiz.json").then(res => res.json());

	for (const question of qdata) {
		quiz.add(question.question, question.answers);
	}

	for (let i = 0; i < qdata.length; i++) {
		const question = quiz.ask(i);
		question_to_html(question);
	}
}

// quiz object
const quiz = {
	cursor_reward: false,
	grade: 0,
	add: function add(prompt, answers) {

		const question = {
			prompt,
			answers,
			answer: answer => question.answers[0] === answer,
		};

		this.questions.push(question);
	},
	ask: function ask(qindex = undefined) {
		return this.questions[qindex ?? rint(this.questions.length)];
	},
	questions: [],
};

// cursor reward, result of trial and error

// canvas
const canvas = document.getElementById("canvas");
// 2d rendering context
const ctx = canvas.getContext("2d");

// variables for the cursor reward
const radius = 40;
const trail_max_length = 31;
const trail = [];
const tick_limter = 30;
const trail_update_limiter = 150;

let x, y;
let last = 0;

function frame(tick) {
	const delta = tick - last;
	if (delta > tick_limter) {
		const { width, height } = canvas;
		last = tick;
		// clear the screen
		clear(width, height);
		// draw the new frame
		if (quiz.cursor_reward) draw(width, height);

		if (x != undefined && y != undefined) {
			trail.unshift({ x, y, angle: trail.length ? Math.atan2(trail[0].x - x, trail[0].y - y) : 0, time: tick });
		}
		while (trail.length > trail_max_length) {
			trail.pop();
		}
	}


	window.requestAnimationFrame(frame);
}

document.addEventListener("DOMContentLoaded", startup);
document.addEventListener("pointermove", locate_cursor);
document.documentElement.addEventListener("resize", resize);

function resize() {
	const { width, height } = document.documentElement.getBoundingClientRect();

	canvas.width = width;
	canvas.height = height;
}

function locate_cursor(event) {
	x = event.x;
	y = event.y;
}

function startup() {
	resize();
	window.requestAnimationFrame(frame);
}

function clear(width, height) {
	ctx.clearRect(0, 0, width, height);
	ctx.fillStyle = "white";
	ctx.fillRect(0, 0, width, height);
}

function draw(width, height) {
	const ox = width / 2;
	const oy = height / 2;

	// const x1 = width / 2 + 150;
	// const y1 = height / 2;

	const x1 = x;
	const y1 = y;

	if (trail.length > 0) {
		for (let i = trail.length - 1; i > 0; i--) {
			const tail = i === trail.length - 1;
			if (tail) {
				ctx.fillStyle = "black";
			} else {
				ctx.fillStyle = `rgb(0, ${lerp(0, 255, i / trail.length)}, 0)`;
			}
			const pos = trail[i];

			ctx.beginPath();
			ctx.strokeStyle = "rgb(0, 255, 0)";

			const theta = Math.atan2(trail[i - 1].y - trail[i].y, trail[i - 1].x - trail[i].x) + (tail ? Math.PI : 0);

			if (tail) {
				const mag = radius * 1.01;
				pos.x += mag * Math.cos(theta);
				pos.y += mag * Math.sin(theta);
			}

			// const otheta = Math.atan2(y - oy, x - ox);

			// const theta = lerp(otheta, pos.angle, i / trail.length);

			draw_segment(pos.x, pos.y, radius * (tail ? 0.9 : 1), 3, theta, i);
			ctx.fill();
		}

		// const pos = trail[0];

		// ctx.strokeStyle = "red";
		// ctx.beginPath();
		// draw_circle(x, y, 30);
		// // ctx.moveTo(x, y);
		// // ctx.lineTo(x, y);
		// ctx.stroke();

		// const R = 50;
		// const T = (0 / 10) * (2 * Math.PI);
		// ctx.beginPath();
		// draw_circle(ox, oy, R);
		// ctx.stroke();
		// ctx.beginPath();
		// ctx.moveTo(ox, oy);
		// ctx.lineTo(R * Math.cos(T) + ox, R * Math.sin(T) + oy);
		// draw_segment(ox, oy, 50, 3, 2 / 10 * (Math.PI * 2));
		// ctx.closePath();
		// ctx.stroke();

		// const angle_t = Math.atan2(y1 - oy, x1 - ox);

		// ctx.beginPath();
		// draw_segment(ox, oy, R, 3, angle_t);
		// ctx.closePath();
		// ctx.stroke();

		// ctx.beginPath();
		// draw_segment(x1, y1, R, 3, 0);
		// ctx.closePath();
		// ctx.stroke();

	}

}

function draw_circle(x, y, radius) {
	ctx.arc(x, y, radius, 0, 2 * Math.PI);
}

function draw_segment(x, y, radius, sides, angle, index) {
	const head = index === 1;
	const tail = index === trail.length - 1;
	const theta = index => (index / sides) * (2 * Math.PI) + angle;
	const point = index => { return { x: radius * Math.cos(theta(index)) + x, y: radius * Math.sin(theta(index)) + y } };

	let pos = point(0);

	ctx.moveTo(pos.x, pos.y);
	for (let i = 0; i < sides; i++) {
		pos = point(i);
		ctx.lineTo(pos.x, pos.y);
	}

	// Tail
	// if (tail) {
	// 	ctx.fillStyle = "black";

	// 	const tx = trail[trail.length - 2].x;
	// 	const ty = trail[trail.length - 2].y;
	// 	const p0 = point(0, tx, ty);
	// 	const p1 = point(1, tx, ty);
	// 	const p2 = point(2, tx, ty);

	// 	const px = trail[trail.length - 2].x;
	// 	const py = trail[trail.length - 1].y;

	// 	ctx.beginPath();
	// 	ctx.moveTo(p2.x, p2.y);
	// 	ctx.lineTo(radius * Math.cos(trail[trail.length - 2].angle + Math.PI) + px, radius * Math.sin(trail[trail.length - 2].angle + Math.PI) + py);
	// 	ctx.lineTo(p1.x, p1.y);
	// 	ctx.closePath();
	// 	ctx.fill();

	// 	ctx.beginPath();
	// 	ctx.moveTo(pos.x, pos.y);
	// 	for (let i = 0; i < sides; i++) {
	// 		pos = point(i);
	// 		ctx.lineTo(pos.x, pos.y, 4);
	// 	}
	// 	ctx.closePath();
	// 	ctx.fill();
	// }

	// Head
	if (head) {
		pos = point(0);
		const pos1 = point(1);
		const pos2 = point(2);

		const x1 = lerp(pos2.x, pos1.x, 1 / 4);
		const y1 = lerp(pos2.y, pos1.y, 1 / 4);

		const x2 = lerp(x1, pos.x, 1 / 4);
		const y2 = lerp(y1, pos.y, 1 / 4);

		const x3 = lerp(pos1.x, pos2.x, 1 / 4);
		const y3 = lerp(pos1.y, pos2.y, 1 / 4);

		const x4 = lerp(x3, pos.x, 1 / 4);
		const y4 = lerp(y3, pos.y, 1 / 4);

		ctx.fillStyle = "red";

		ctx.beginPath();
		draw_circle(x2, y2, 5);
		ctx.fill();

		ctx.beginPath();
		draw_circle(x4, y4, 5);
		ctx.fill();
	}
}



// Arrow clicked infos
const arrow1 = document.querySelector(".arrow-1");
const arrow2 = document.querySelector(".arrow-2");
const arrow3 = document.querySelector(".arrow-3");
const arrow4 = document.querySelector(".arrow-4");

const popInfo = document.querySelector(".pop-info");

arrow1.addEventListener("click", () => {
    popInfo.textContent = "The laptop sends an HTTP request to the router through Wi-Fi.";
	popInfo.style.fontWeight = "bold";
});

arrow2.addEventListener("click", () => {
    popInfo.textContent = "The router forwards the HTTP request to the Minnie server through Ethernet.";
	popInfo.style.fontWeight = "bold";
});

arrow3.addEventListener("click", () => {
    popInfo.textContent = "The Minnie server processes the request and sends an HTTP response back to the router.";
	popInfo.style.fontWeight = "bold";
});

arrow4.addEventListener("click", () => {
    popInfo.textContent = "The router forwards the response to the laptop, and the browser displays the website.";
	popInfo.style.fontWeight = "bold";
});



const demoButton = document.getElementById("demo-button");
const demoText = document.getElementById("demo-text");

let count = 0;

demoButton.addEventListener("click", () => {
    count++;
    demoText.textContent = `You clicked ${count} times!`;
});



const cartoonImg = document.querySelector(".cartoon-img");
const lightbox = document.querySelector(".lightbox");
const expandedImg = document.querySelector(".expanded-img");
const closeLightbox = document.querySelector(".close-lightbox");

cartoonImg.addEventListener("click", () => {
    expandedImg.src = cartoonImg.src;
    lightbox.style.display = "flex";
});

closeLightbox.addEventListener("click", () => {
    lightbox.style.display = "none";
});

lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) {
        lightbox.style.display = "none";
    }
});