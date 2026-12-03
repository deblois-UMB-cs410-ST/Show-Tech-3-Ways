// arjun 

// console.log("hello galaxy");

let carousel = document.querySelector(".carousel-container");
let next = document.getElementById("next"); // button ref
let prev = document.getElementById("prev"); // button ref
let active_index = 0;
const slides = carousel.querySelectorAll(".slide");

// console.log(next);
// console.log(prev);

next.addEventListener("click", _ => {
  slides[active_index].classList.toggle("active");
  active_index = (active_index + 1) % (slides.length);
  slides[active_index].classList.toggle("active");
  // console.log("next", active_index);  // test functionality (test passed)
});

prev.addEventListener("click", _ => {
  slides[active_index].classList.toggle("active");
  active_index--;
  if (active_index < 0) {
    active_index = slides.length - 1;
  }
 slides[active_index].classList.toggle("active");
//  console.log("prev", active_index);  // tests functionality (test passed))
});