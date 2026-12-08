// Arjun 

// console.log("hello galaxy");

// parent elment for slides
let carousel = document.querySelector(".carousel-container");

// next button ref
let next = document.getElementById("next");
// prev button ref
let prev = document.getElementById("prev");
// index of the active slide
let active_index = 0;
// slides collection
const slides = carousel.querySelectorAll(".slide");

// console.log(next);
// console.log(prev);

// next slide
next.addEventListener("click", _ => {
    slides[active_index].classList.toggle("active");
    active_index = (active_index + 1) % (slides.length);
    slides[active_index].classList.toggle("active");
    // console.log("next", active_index);  // test functionality (test passed)
});

// previous slide
prev.addEventListener("click", _ => {
    slides[active_index].classList.toggle("active");
    active_index--;
    if (active_index < 0) {
        active_index = slides.length - 1;
    }
    slides[active_index].classList.toggle("active");
    //  console.log("prev", active_index);  // tests functionality (test passed))
});
