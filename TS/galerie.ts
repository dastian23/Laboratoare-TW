const images: string[] = [
    "/static/MEDIA/FMI_logo.png", 
    "/static/MEDIA/login_uvt_info.jpeg",
    "/static/MEDIA/absolventi_pfc-1-1.png" // You can replace this with another image
];

const mainImage = document.getElementById("carousel-image") as HTMLImageElement;

if (!mainImage) throw new Error("Image container not found");

let currentIndex = 0;

// Auto-slide logic with CSS animation integration
function showNextImage() {
    mainImage.classList.add("img-anim"); // trigger fade-out

    setTimeout(() => {
        currentIndex = (currentIndex + 1) % images.length;
        mainImage.src = images[currentIndex];
        
        mainImage.classList.remove("img-anim"); // trigger fade-in
    }, 500); 
}

setInterval(showNextImage, 3000);