let correctAnswers = 0;
const totalAnimals = 9;
let draggedElement = null;

// Initialize drag and drop with touch support
function initializeDragAndDrop() {
    const animals = document.querySelectorAll('.animal-item');
    const dropZones = document.querySelectorAll('.drop-zone');

    animals.forEach(animal => {
        // Desktop drag events
        animal.addEventListener('dragstart', handleDragStart);
        animal.addEventListener('dragend', handleDragEnd);
        
        // Mobile touch events
        animal.addEventListener('touchstart', handleTouchStart, { passive: false });
        animal.addEventListener('touchmove', handleTouchMove, { passive: false });
        animal.addEventListener('touchend', handleTouchEnd, { passive: false });
    });

    dropZones.forEach(zone => {
        zone.addEventListener('dragover', handleDragOver);
        zone.addEventListener('dragenter', handleDragEnter);
        zone.addEventListener('dragleave', handleDragLeave);
        zone.addEventListener('drop', handleDrop);
    });
}

function handleDragStart(e) {
    draggedElement = this;
    this.style.opacity = '0.5';
}

function handleDragEnd(e) {
    this.style.opacity = '1';
}

function handleDragOver(e) {
    e.preventDefault();
}

function handleDragEnter(e) {
    e.preventDefault();
    this.classList.add('drag-over');
}

function handleDragLeave(e) {
    this.classList.remove('drag-over');
}

function handleDrop(e) {
    e.preventDefault();
    this.classList.remove('drag-over');

    if (draggedElement) {
        const animalCategory = draggedElement.dataset.category;
        const dropZoneCategory = this.dataset.category;

        if (animalCategory === dropZoneCategory) {
            // Correct answer
            showFeedback('✅ Correto! Muito bem!', 'correct');
            moveAnimalToCategory(draggedElement, this);
            correctAnswers++;
            updateProgress();
            
            if (correctAnswers === totalAnimals) {
                setTimeout(showCompletionMessage, 1000);
            }
        } else {
            // Incorrect answer
            showFeedback('❌ Ops! Tente novamente.', 'incorrect');
            draggedElement.classList.add('incorrect-feedback');
            setTimeout(() => {
                draggedElement.classList.remove('incorrect-feedback');
            }, 500);
        }
    }
}

// Touch event handlers for mobile
let touchStartX, touchStartY;
let touchElement = null;
let clone = null;

function handleTouchStart(e) {
    e.preventDefault();
    touchElement = this;
    const touch = e.touches[0];
    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
    
    // Create visual feedback
    this.style.opacity = '0.8';
}

function handleTouchMove(e) {
    e.preventDefault();
    if (!touchElement) return;

    const touch = e.touches[0];
    const currentX = touch.clientX;
    const currentY = touch.clientY;

    // Create clone for visual feedback if not exists
    if (!clone) {
        clone = touchElement.cloneNode(true);
        clone.classList.add('dragging');
        clone.style.position = 'fixed';
        clone.style.zIndex = '1000';
        clone.style.pointerEvents = 'none';
        document.body.appendChild(clone);
    }

    // Update clone position
    clone.style.left = (currentX - 50) + 'px';
    clone.style.top = (currentY - 50) + 'px';

    // Check if over drop zone
    const elementBelow = document.elementFromPoint(currentX, currentY);
    const dropZone = elementBelow?.closest('.drop-zone');
    
    // Remove previous highlights
    document.querySelectorAll('.drop-zone').forEach(zone => {
        zone.classList.remove('drag-over');
    });
    
    // Highlight current drop zone
    if (dropZone) {
        dropZone.classList.add('drag-over');
    }
}

function handleTouchEnd(e) {
    e.preventDefault();
    if (!touchElement) return;

    const touch = e.changedTouches[0];
    const elementBelow = document.elementFromPoint(touch.clientX, touch.clientY);
    const dropZone = elementBelow?.closest('.drop-zone');

    // Clean up
    touchElement.style.opacity = '1';
    if (clone) {
        document.body.removeChild(clone);
        clone = null;
    }

    // Remove all highlights
    document.querySelectorAll('.drop-zone').forEach(zone => {
        zone.classList.remove('drag-over');
    });

    // Process drop
    if (dropZone) {
        draggedElement = touchElement;
        const animalCategory = touchElement.dataset.category;
        const dropZoneCategory = dropZone.dataset.category;

        if (animalCategory === dropZoneCategory) {
            // Correct answer
            showFeedback('✅ Correto! Muito bem!', 'correct');
            moveAnimalToCategory(touchElement, dropZone);
            correctAnswers++;
            updateProgress();
            
            if (correctAnswers === totalAnimals) {
                setTimeout(showCompletionMessage, 1000);
            }
        } else {
            // Incorrect answer
            showFeedback('❌ Ops! Tente novamente.', 'incorrect');
            touchElement.classList.add('incorrect-feedback');
            setTimeout(() => {
                touchElement.classList.remove('incorrect-feedback');
            }, 500);
        }
    }

    touchElement = null;
}

function moveAnimalToCategory(animal, dropZone) {
    const categoryContainer = dropZone.querySelector('[id$="-items"]');
    animal.classList.add('correct-feedback');
    animal.classList.remove('animal-item');
    animal.draggable = false;
    animal.style.cursor = 'default';
    animal.classList.add('bg-green-100', 'border-green-300');
    animal.classList.remove('bg-yellow-100', 'border-yellow-300');
    categoryContainer.appendChild(animal);
}

function showFeedback(message, type) {
    const feedback = document.getElementById('feedback');
    feedback.textContent = message;
    feedback.className = `text-lg font-medium h-8 ${type === 'correct' ? 'text-green-600' : 'text-red-600'}`;
    
    setTimeout(() => {
        feedback.textContent = '';
        feedback.className = 'text-lg font-medium h-8';
    }, 2000);
}

function updateProgress() {
    const progressBar = document.getElementById('progress-bar');
    const progressText = document.getElementById('progress-text');
    const percentage = (correctAnswers / totalAnimals) * 100;
    
    progressBar.style.width = percentage + '%';
    progressText.textContent = `${correctAnswers}/${totalAnimals}`;
}

function showCompletionMessage() {
    document.getElementById('completion-message').classList.remove('hidden');
}

function resetGame() {
    correctAnswers = 0;
    updateProgress();
    
    // Move all animals back to the original container
    const animalsContainer = document.getElementById('animals-container');
    const placedAnimals = document.querySelectorAll('[data-animal]');
    
    placedAnimals.forEach(animal => {
        animal.classList.remove('correct-feedback', 'bg-green-100', 'border-green-300');
        animal.classList.add('animal-item', 'bg-yellow-100', 'border-yellow-300');
        animal.draggable = true;
        animal.style.cursor = 'grab';
        animalsContainer.appendChild(animal);
    });
    
    // Clear feedback
    document.getElementById('feedback').textContent = '';
    document.getElementById('completion-message').classList.add('hidden');
    
    // Reinitialize drag and drop
    initializeDragAndDrop();
}

// Event listeners
document.getElementById('reset-btn').addEventListener('click', resetGame);
document.getElementById('play-again-btn').addEventListener('click', resetGame);

// Initialize the game
initializeDragAndDrop();