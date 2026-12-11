import { state, listingIcons } from './state.js';
import { createListing, updateListing, contactSeller, markListingSold, deleteListing, reportListing } from '../api.js';
import { showToast } from '../utils.js';
import { renderFeedListings, renderMyListings } from './search-filter.js';
import { initializeSwiperDeck } from './swiper-deck.js';
import { removeFromWishlist, renderWishlist } from './wishlist-manager.js';
import { switchTab } from './tab-router.js';
import { saveWishlist } from '../api.js';

let listModal = null;
let btnCloseListModal = null;
let createListingForm = null;
let accumulatedFiles = new DataTransfer();
let editAccumulatedFiles = new DataTransfer();
let editRetainedImageIndices = [];

let detailModal = null;
let btnCloseDetailModal = null;
let detailItemTitle = null;
let detailItemIconWrapper = null;
let detailItemCategory = null;
let detailItemCondition = null;
let detailItemPrice = null;
let detailItemSeller = null;
let detailItemDesc = null;
let btnDetailAddWishlist = null;
let btnDetailContact = null;
let btnDetailReport = null;

// Carousel modal elements
let imageCarouselModal = null;
let btnCloseCarouselModal = null;
let carouselPrev = null;
let carouselNext = null;
let carouselImage = null;
let carouselIndicators = null;
let currentCarouselImages = [];
let currentCarouselIndex = 0;

let noImagesModal = null;
let btnCloseNoImages = null;
let btnNoImagesOk = null;

let reportModal = null;
let btnCloseReportModal = null;
let btnReportSubmit = null;
let reportReasonSelect = null;
let currentReportListing = null;

let stopSwipingModal = null;
let btnCloseStopModal = null;
let btnStopReviewWishlist = null;
let btnStopGoHome = null;

let contactWarningModal = null;
let btnCloseContactWarning = null;
let btnConfirmContact = null;
let btnCancelContact = null;
let currentContactTarget = null;
let currentContactBtn = null;

/**
 * Initializes listing creation modals and detailed info popups DOM elements & events
 */
export function initModals() {
  const fabCreateListing = document.getElementById('fab-create-listing');
  listModal = document.getElementById('listing-modal');
  btnCloseListModal = document.getElementById('btn-close-list-modal');
  createListingForm = document.getElementById('form-create-listing');

  detailModal = document.getElementById('detail-modal');
  btnCloseDetailModal = document.getElementById('btn-close-detail-modal');
  detailItemTitle = document.getElementById('detail-item-title');
  detailItemIconWrapper = document.getElementById('detail-item-icon-wrapper');
  detailItemCategory = document.getElementById('detail-item-category');
  detailItemCondition = document.getElementById('detail-item-condition');
  detailItemPrice = document.getElementById('detail-item-price');
  detailItemSeller = document.getElementById('detail-item-seller');
  detailItemDesc = document.getElementById('detail-item-desc');
  btnDetailAddWishlist = document.getElementById('btn-detail-add-wishlist');
  btnDetailContact = document.getElementById('btn-detail-contact');
  btnDetailReport = document.getElementById('btn-detail-report');

  reportModal = document.getElementById('report-modal');
  btnCloseReportModal = document.getElementById('btn-close-report-modal');
  btnReportSubmit = document.getElementById('btn-report-submit');
  reportReasonSelect = document.getElementById('report-reason-input');

  // Open listing creation form modal
  if (fabCreateListing) {
    fabCreateListing.addEventListener('click', () => {
      const u = state.user;
      if (!u.address || !u.address.streetAddress || !u.address.city || !u.address.state || !u.address.pincode) {
        showToast('Please complete your address in the Profile tab first.', 'error');
        switchTab('profile');
        return;
      }
      if (listModal) listModal.classList.remove('hidden');
    });
  }

  // Initialize Stop Swiping Exit Choices Modal
  stopSwipingModal = document.getElementById('stop-swiping-modal');
  btnCloseStopModal = document.getElementById('btn-close-stop-modal');
  btnStopReviewWishlist = document.getElementById('btn-stop-review-wishlist');
  btnStopGoHome = document.getElementById('btn-stop-go-home');

  // Initialize Contact Warning Modal
  contactWarningModal = document.getElementById('contact-warning-modal');
  btnCloseContactWarning = document.getElementById('btn-close-contact-warning');
  btnConfirmContact = document.getElementById('btn-confirm-contact');
  btnCancelContact = document.getElementById('btn-cancel-contact');

  if (btnCloseContactWarning) {
    btnCloseContactWarning.addEventListener('click', () => {
      if (contactWarningModal) contactWarningModal.classList.add('hidden');
      currentContactTarget = null;
      currentContactBtn = null;
    });
  }

  if (btnCancelContact) {
    btnCancelContact.addEventListener('click', () => {
      if (contactWarningModal) contactWarningModal.classList.add('hidden');
      currentContactTarget = null;
      currentContactBtn = null;
    });
  }

  if (btnConfirmContact) {
    btnConfirmContact.addEventListener('click', async () => {
      if (!currentContactTarget || !currentContactBtn) return;
      
      if (contactWarningModal) contactWarningModal.classList.add('hidden');
      
      try {
        currentContactBtn.textContent = 'Sending...';
        currentContactBtn.disabled = true;
        const sharePhoneToggle = document.getElementById('toggle-share-phone');
        const sharePhone = sharePhoneToggle ? sharePhoneToggle.checked : false;
        await contactSeller(currentContactTarget, sharePhone);
        showToast('Email sent to seller!', 'success');
        currentContactBtn.textContent = 'Sent!';
      } catch (err) {
        showToast(err.message || 'Failed to send email.', 'error');
        currentContactBtn.textContent = 'Contact User';
        currentContactBtn.disabled = false;
      }
    });
  }

  if (btnCloseStopModal) {
    btnCloseStopModal.addEventListener('click', () => {
      if (stopSwipingModal) stopSwipingModal.classList.add('hidden');
    });
  }

  if (stopSwipingModal) {
    stopSwipingModal.addEventListener('click', (e) => {
      if (e.target === stopSwipingModal) {
        stopSwipingModal.classList.add('hidden');
      }
    });
  }

  if (btnStopReviewWishlist) {
    btnStopReviewWishlist.addEventListener('click', () => {
      if (stopSwipingModal) stopSwipingModal.classList.add('hidden');
      switchTab('wishlist');
    });
  }

  if (btnStopGoHome) {
    btnStopGoHome.addEventListener('click', () => {
      if (stopSwipingModal) stopSwipingModal.classList.add('hidden');
      switchTab('home');
    });
  }

  // Initialize Carousel Modal Elements
  imageCarouselModal = document.getElementById('imageCarouselModal');
  btnCloseCarouselModal = document.getElementById('btn-close-carousel-modal');
  carouselPrev = document.getElementById('carouselPrev');
  carouselNext = document.getElementById('carouselNext');
  carouselImage = document.getElementById('carouselImage');
  carouselIndicators = document.getElementById('carouselIndicators');

  noImagesModal = document.getElementById('no-images-modal');
  btnCloseNoImages = document.getElementById('btn-close-no-images');
  btnNoImagesOk = document.getElementById('btn-no-images-ok');

  if (btnCloseNoImages) {
    btnCloseNoImages.addEventListener('click', () => {
      if (noImagesModal) noImagesModal.classList.add('hidden');
    });
  }

  if (btnNoImagesOk) {
    btnNoImagesOk.addEventListener('click', () => {
      if (noImagesModal) noImagesModal.classList.add('hidden');
    });
  }

  if (noImagesModal) {
    noImagesModal.addEventListener('click', (e) => {
      if (e.target === noImagesModal) {
        noImagesModal.classList.add('hidden');
      }
    });
  }

  if (imageCarouselModal) {
    imageCarouselModal.addEventListener('click', (e) => {
      if (e.target === imageCarouselModal) {
        imageCarouselModal.classList.add('hidden');
      }
    });
  }

  if (btnCloseCarouselModal) {
    btnCloseCarouselModal.addEventListener('click', () => {
      if (imageCarouselModal) imageCarouselModal.classList.add('hidden');
    });
  }

  if (carouselPrev) {
    carouselPrev.addEventListener('click', (e) => {
      e.stopPropagation();
      if (currentCarouselImages.length === 0) return;
      currentCarouselIndex = (currentCarouselIndex - 1 + currentCarouselImages.length) % currentCarouselImages.length;
      carouselImage.src = currentCarouselImages[currentCarouselIndex];
      updateCarouselIndicators();
    });
  }

  if (carouselNext) {
    carouselNext.addEventListener('click', (e) => {
      e.stopPropagation();
      if (currentCarouselImages.length === 0) return;
      currentCarouselIndex = (currentCarouselIndex + 1) % currentCarouselImages.length;
      carouselImage.src = currentCarouselImages[currentCarouselIndex];
      updateCarouselIndicators();
    });
  }

  // Close detail modal also closes carousel if open
  if (btnCloseDetailModal) {
    btnCloseDetailModal.addEventListener('click', () => {
      closeDetailModal();
      if (imageCarouselModal) imageCarouselModal.classList.add('hidden');
    });
  }


  // Close listing creation modal
  if (btnCloseListModal) {
    btnCloseListModal.addEventListener('click', closeListModal);
  }

  // Background overlay click modal closer
  if (detailModal) {
    detailModal.addEventListener('click', (e) => {
      if (e.target === detailModal) {
        closeDetailModal();
      }
    });
  }

  // Report Modal Logic
  function closeReportModal() {
    if (reportModal) reportModal.classList.add('hidden');
    currentReportListing = null;
  }

  if (btnCloseReportModal) btnCloseReportModal.addEventListener('click', closeReportModal);
  if (reportModal) {
    reportModal.addEventListener('click', (e) => {
      if (e.target === reportModal) closeReportModal();
    });
  }

  if (btnDetailReport) {
    btnDetailReport.addEventListener('click', () => {
      currentReportListing = window.currentDetailListing || currentReportListing || (typeof item !== 'undefined' ? item : null);
      // Wait, in this scope `item` is not defined. We can set it in openDetailModal.
      if (reportModal) reportModal.classList.remove('hidden');
    });
  }

  if (btnReportSubmit) {
    btnReportSubmit.addEventListener('click', async () => {
      if (!currentReportListing) return;
      let reason = reportReasonSelect ? reportReasonSelect.value : 'Other';
      if (reason === 'Other') {
        const customInput = document.getElementById('report-issue-input');
        if (customInput && customInput.value.trim()) {
          reason = customInput.value.trim();
        }
      }
      
      try {
        btnReportSubmit.textContent = 'Submitting...';
        btnReportSubmit.disabled = true;
        await reportListing(currentReportListing.id, reason);
        showToast('Listing reported to moderation team.', 'success');
        closeReportModal();
        closeDetailModal();
      } catch (err) {
        showToast(err.message || 'Failed to report listing.', 'error');
      } finally {
        btnReportSubmit.textContent = 'Submit Report';
        btnReportSubmit.disabled = false;
      }
    });
  }

  // Custom Category Dropdown Logic
  const listCategoryWrapper = document.getElementById('list-category-wrapper');
  const listCategoryTrigger = document.getElementById('list-category-trigger');
  const listCategoryDisplay = document.getElementById('list-category-display');
  const listCategoryOptions = document.querySelectorAll('#list-category-options .custom-option');
  const listCategoryInput = document.getElementById('list-category');

  if (listCategoryTrigger) {
    listCategoryTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      listCategoryWrapper.classList.toggle('open');
    });
  }

  // Restore persisted category
  const savedCategory = localStorage.getItem('listCategory');
  if (savedCategory && listCategoryOptions) {
    listCategoryOptions.forEach(opt => {
      if (opt.getAttribute('data-value') === savedCategory) {
        listCategoryDisplay.textContent = opt.textContent;
        if (listCategoryInput) listCategoryInput.value = savedCategory;
        opt.classList.add('selected');
        // Keep the dropdown open
        if (listCategoryWrapper) listCategoryWrapper.classList.add('open');
      }
    });
  }

  listCategoryOptions.forEach(option => {
    option.addEventListener('click', (e) => {
      e.stopPropagation();
      const value = option.getAttribute('data-value');
      listCategoryDisplay.textContent = option.textContent;
      if (listCategoryInput) listCategoryInput.value = value;
      // Persist selection
      localStorage.setItem('listCategory', value);
      listCategoryWrapper.classList.remove('open');
      listCategoryOptions.forEach(opt => opt.classList.remove('selected'));
      option.classList.add('selected');
    });
  });

  // Custom Condition Dropdown Logic
  const listConditionWrapper = document.getElementById('list-condition-wrapper');
  const listConditionTrigger = document.getElementById('list-condition-trigger');
  const listConditionDisplay = document.getElementById('list-condition-display');
  const listConditionOptions = document.querySelectorAll('#list-condition-options .custom-option');
  const listConditionInput = document.getElementById('list-condition');

  if (listConditionTrigger) {
    listConditionTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      listConditionWrapper.classList.toggle('open');
    });
  }

  listConditionOptions.forEach(option => {
    option.addEventListener('click', (e) => {
      e.stopPropagation();
      const value = option.getAttribute('data-value');
      listConditionDisplay.textContent = option.textContent;
      if (listConditionInput) listConditionInput.value = value;
      listConditionWrapper.classList.remove('open');
      listConditionOptions.forEach(opt => opt.classList.remove('selected'));
      option.classList.add('selected');
    });
  });

  // Custom Report Reason Dropdown Logic
  const reportReasonWrapper = document.getElementById('report-reason-wrapper');
  const reportReasonTrigger = document.getElementById('report-reason-trigger');
  const reportReasonDisplay = document.getElementById('report-reason-display');
  const reportReasonOptions = document.querySelectorAll('#report-reason-options .custom-option');
  const reportIssueContainer = document.getElementById('report-issue-container');
  
  if (reportReasonTrigger) {
    reportReasonTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      reportReasonWrapper.classList.toggle('open');
    });
  }

  reportReasonOptions.forEach(option => {
    option.addEventListener('click', (e) => {
      e.stopPropagation();
      const value = option.getAttribute('data-value');
      reportReasonDisplay.textContent = option.textContent;
      if (reportReasonSelect) reportReasonSelect.value = value;
      // Show / hide custom textarea based on selection
      if (value === 'Other') {
        reportIssueContainer.classList.remove('hidden');
      } else {
        reportIssueContainer.classList.add('hidden');
      }
      reportReasonWrapper.classList.remove('open');
      reportReasonOptions.forEach(opt => opt.classList.remove('selected'));
      option.classList.add('selected');
    });
  });

  document.addEventListener('click', () => {
    if (listCategoryWrapper) listCategoryWrapper.classList.remove('open');
    if (listConditionWrapper) listConditionWrapper.classList.remove('open');
    if (reportReasonWrapper) reportReasonWrapper.classList.remove('open');
    const soldToWrapper = document.getElementById('sold-to-wrapper');
    if (soldToWrapper) soldToWrapper.classList.remove('open');
  });

  // Image Upload Logic (Dedicated Modal)
  const btnUploadImages = document.getElementById('btn-upload-images');
  const listingImagesInput = document.getElementById('listingImages');
  const imageUploadModal = document.getElementById('image-upload-modal');
  const uploadDropzone = document.getElementById('upload-dropzone');
  const uploadFileList = document.getElementById('upload-file-list');
  const btnCloseUploadModal = document.getElementById('btn-close-upload-modal');
  const btnConfirmUploads = document.getElementById('btn-confirm-uploads');

  const closeUploadModal = () => {
    if (imageUploadModal) imageUploadModal.classList.add('hidden');
  };

  const renderFileList = () => {
    if (!uploadFileList) return;
    uploadFileList.innerHTML = '';
    const fileCount = accumulatedFiles.files.length;
    
    if (fileCount > 0) {
      for (let i = 0; i < fileCount; i++) {
        const file = accumulatedFiles.files[i];
        const li = document.createElement('li');
        li.textContent = file.name;
        
        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'remove-file-btn';
        removeBtn.innerHTML = '&times;';
        removeBtn.title = 'Remove image';
        removeBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const newDt = new DataTransfer();
          for (let j = 0; j < accumulatedFiles.files.length; j++) {
            if (j !== i) newDt.items.add(accumulatedFiles.files[j]);
          }
          accumulatedFiles = newDt;
          if (listingImagesInput) listingImagesInput.files = accumulatedFiles.files;
          renderFileList();
        });
        
        li.appendChild(removeBtn);
        uploadFileList.appendChild(li);
      }
      if (btnUploadImages) btnUploadImages.innerHTML = `Images Selected (${fileCount}) 📷`;
    } else {
      if (btnUploadImages) btnUploadImages.innerHTML = 'Upload Images 📷';
    }
  };

  if (btnCloseUploadModal) btnCloseUploadModal.addEventListener('click', closeUploadModal);
  if (btnConfirmUploads) btnConfirmUploads.addEventListener('click', closeUploadModal);

  if (imageUploadModal) {
    imageUploadModal.addEventListener('click', (e) => {
      if (e.target === imageUploadModal) closeUploadModal();
    });
  }

  if (btnUploadImages && imageUploadModal) {
    btnUploadImages.addEventListener('click', () => {
      imageUploadModal.classList.remove('hidden');
    });
  }

  if (uploadDropzone && listingImagesInput) {
    uploadDropzone.addEventListener('click', () => {
      listingImagesInput.click();
    });
    uploadDropzone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        listingImagesInput.click();
      }
    });
  }
  
  if (listingImagesInput) {
    listingImagesInput.addEventListener('change', () => {
      const newFiles = listingImagesInput.files;
      let added = 0;
      let rejected = 0;

      for (let i = 0; i < newFiles.length; i++) {
        if (accumulatedFiles.items.length < 3) {
          // Prevent exact duplicates
          let exists = false;
          for(let j = 0; j < accumulatedFiles.files.length; j++){
             if(accumulatedFiles.files[j].name === newFiles[i].name) exists = true;
          }
          if(!exists) {
            accumulatedFiles.items.add(newFiles[i]);
            added++;
          }
        } else {
          rejected++;
        }
      }

      // Sync back to input and UI
      listingImagesInput.files = accumulatedFiles.files;
      renderFileList();

      if (rejected > 0) {
        showToast('Limit reached! Only 3 images total are allowed.', 'error');
      } else if (added > 0) {
        showToast(`${added} image(s) added!`, 'success');
      }
    });
  }

  // Listing creation form submit handler
  if (createListingForm) {
    createListingForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const name = createListingForm.elements['name'].value.trim();
      let price = createListingForm.elements['price'].value.trim();
      const condition = createListingForm.elements['condition'].value.trim();
      const category = createListingForm.elements['category'].value.trim();
      const desc = createListingForm.elements['desc'].value.trim();

      if (!name || !price || !condition || !category || !desc) {
        showToast('Please fill out all listing fields.', 'error');
        return;
      }

      if (!price.startsWith('Rs')) {
        price = 'Rs ' + price;
      }

      const randomIconIndex = Math.floor(Math.random() * listingIcons.length);
      const colorClass = Math.random() > 0.5 ? 'color-violet' : 'color-cyan';

      const formData = new FormData(createListingForm);
      formData.set('price', price); // Ensure prefix is preserved
      formData.append('seller', state.user.username);
      formData.append('colorClass', colorClass);
      formData.append('svg', listingIcons[randomIconIndex]);

      try {
        showToast('Publishing listing...', 'info');
        const result = await createListing(formData);

        // Prepend to local listing stack
        state.listings.unshift(result.listing);
        
        closeListModal();
        showToast('Listing published successfully! 🚀', 'success');

        // Update grid tables
        renderFeedListings();
        renderMyListings();
        initializeSwiperDeck();
      } catch (err) {
        showToast(err.message || 'Failed to publish listing.', 'error');
      }
    });
  }

  // Edit Listing Modal Logic
  const editModal = document.getElementById('edit-listing-modal');
  const btnCloseEditModal = document.getElementById('btn-close-edit-modal');
  const editListingForm = document.getElementById('form-edit-listing');

  if (btnCloseEditModal) {
    btnCloseEditModal.addEventListener('click', () => {
      if (editModal) editModal.classList.add('hidden');
    });
  }

  const setupCustomSelect = (wrapperId, triggerId, displayId, optionsSelector, inputId) => {
    const wrapper = document.getElementById(wrapperId);
    const trigger = document.getElementById(triggerId);
    const display = document.getElementById(displayId);
    const options = document.querySelectorAll(optionsSelector);
    const hiddenInput = document.getElementById(inputId);

    if (!wrapper || !trigger || !display || !hiddenInput) return;

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      wrapper.classList.toggle('open');
    });

    options.forEach(option => {
      option.addEventListener('click', (e) => {
        e.stopPropagation();
        const value = option.getAttribute('data-value');
        display.textContent = option.textContent;
        hiddenInput.value = value;
        wrapper.classList.remove('open');
        options.forEach(opt => opt.classList.remove('selected'));
        option.classList.add('selected');
      });
    });
  };

  setupCustomSelect('edit-condition-wrapper', 'edit-condition-trigger', 'edit-condition-display', '#edit-condition-options .custom-option', 'edit-condition');
  setupCustomSelect('edit-category-wrapper', 'edit-category-trigger', 'edit-category-display', '#edit-category-options .custom-option', 'edit-category');

  if (editListingForm) {
    editListingForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = editListingForm.elements['id'].value;
      const name = editListingForm.elements['name'].value.trim();
      let price = editListingForm.elements['price'].value.trim();
      const condition = editListingForm.elements['condition'].value.trim();
      const category = editListingForm.elements['category'].value.trim();
      const desc = editListingForm.elements['desc'].value.trim();

      if (!name || !price || !condition || !category || !desc) {
        showToast('Please fill out all listing fields.', 'error');
        return;
      }

      if (!price.startsWith('Rs')) {
        price = 'Rs ' + price;
      }

      try {
        showToast('Updating listing...', 'info');
        const result = await updateListing(id, { name, price, condition, category, desc });
        
        // Update local state
        const index = state.listings.findIndex(l => l.id == Number(id));
        if (index !== -1) {
          state.listings[index] = { ...state.listings[index], ...result.listing };
        }
        
        if (editModal) editModal.classList.add('hidden');
        showToast('Listing updated successfully!', 'success');
        
        renderFeedListings();
        renderMyListings();
        initializeSwiperDeck();
      } catch (err) {
        showToast(err.message || 'Failed to update listing.', 'error');
      }
    });
  }

  // Globally expose function to open edit modal (called from search-filter.js)
  window.openEditModal = (item) => {
    if (!editModal || !editListingForm) return;
    
    editListingForm.elements['id'].value = item.id;
    editListingForm.elements['name'].value = item.name;
    editListingForm.elements['price'].value = item.price.replace('Rs ', '');
    editListingForm.elements['condition'].value = item.condition;
    editListingForm.elements['category'].value = item.category;
    editListingForm.elements['desc'].value = item.desc;
    
    document.getElementById('edit-condition-display').textContent = item.condition;
    document.getElementById('edit-category-display').textContent = item.category;
    
    editModal.classList.remove('hidden');
  };
}

export function closeListModal() {
  if (listModal) listModal.classList.add('hidden');
  if (createListingForm) {
    createListingForm.reset();
    const btnUploadImages = document.getElementById('btn-upload-images');
    if (btnUploadImages) {
      btnUploadImages.innerHTML = 'Upload Images 📷';
    }
    const uploadFileList = document.getElementById('upload-file-list');
    if (uploadFileList) {
      uploadFileList.innerHTML = '';
    }
    
    // Clear global image accumulation
    accumulatedFiles = new DataTransfer();
    const listingImagesInput = document.getElementById('listingImages');
    if (listingImagesInput) listingImagesInput.files = accumulatedFiles.files;
  }
}

export function closeDetailModal() {
  if (detailModal) detailModal.classList.add('hidden');
}

function updateCarouselIndicators() {
  if (!carouselIndicators) return;
  carouselIndicators.innerHTML = '';
  if (currentCarouselImages.length <= 1) return; // Only show indicators if > 1 image
  for (let i = 0; i < currentCarouselImages.length; i++) {
    const dot = document.createElement('div');
    dot.className = `carousel-dot ${i === currentCarouselIndex ? 'active' : ''}`;
    dot.addEventListener('click', (e) => {
      e.stopPropagation();
      currentCarouselIndex = i;
      carouselImage.src = currentCarouselImages[i];
      updateCarouselIndicators();
    });
    carouselIndicators.appendChild(dot);
  }
}

/**
 * Opens detailed view modal for a specific marketplace listing
 * @param {object} item 
 */

export function renderEditImages(listingId) {
  const container = document.getElementById('edit-images-container');
  const btnAdd = document.getElementById('btn-edit-upload-images');
  if (!container) return;
  container.innerHTML = '';
  
  const totalCount = editRetainedImageIndices.length + editAccumulatedFiles.files.length;
  if (btnAdd) {
     if (totalCount >= 3) {
       btnAdd.style.display = 'none';
     } else {
       btnAdd.style.display = 'block';
       btnAdd.innerHTML = `Add New Image 📷 (${3 - totalCount} left)`;
     }
  }

  editRetainedImageIndices.forEach((imgIndex) => {
    const wrap = document.createElement('div');
    wrap.style.position = 'relative';
    wrap.style.width = '80px';
    wrap.style.height = '80px';
    
    const img = document.createElement('img');
    img.src = `/api/listings/${listingId}/image/${imgIndex}`;
    img.style.width = '100%';
    img.style.height = '100%';
    img.style.objectFit = 'cover';
    img.style.borderRadius = '4px';

    const rmBtn = document.createElement('button');
    rmBtn.type = 'button';
    rmBtn.innerHTML = '&times;';
    rmBtn.style.position = 'absolute';
    rmBtn.style.top = '-5px';
    rmBtn.style.right = '-5px';
    rmBtn.style.background = 'var(--accent-danger)';
    rmBtn.style.color = '#fff';
    rmBtn.style.border = 'none';
    rmBtn.style.borderRadius = '50%';
    rmBtn.style.width = '20px';
    rmBtn.style.height = '20px';
    rmBtn.style.cursor = 'pointer';
    rmBtn.style.fontSize = '12px';
    
    rmBtn.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      editRetainedImageIndices = editRetainedImageIndices.filter(i => i !== imgIndex);
      renderEditImages(listingId);
    };

    wrap.appendChild(img);
    wrap.appendChild(rmBtn);
    container.appendChild(wrap);
  });

  for (let i = 0; i < editAccumulatedFiles.files.length; i++) {
    const file = editAccumulatedFiles.files[i];
    const wrap = document.createElement('div');
    wrap.style.position = 'relative';
    wrap.style.width = '80px';
    wrap.style.height = '80px';
    
    const img = document.createElement('img');
    img.src = URL.createObjectURL(file);
    img.style.width = '100%';
    img.style.height = '100%';
    img.style.objectFit = 'cover';
    img.style.borderRadius = '4px';
    img.style.border = '2px dashed var(--accent-pink)';

    const rmBtn = document.createElement('button');
    rmBtn.type = 'button';
    rmBtn.innerHTML = '&times;';
    rmBtn.style.position = 'absolute';
    rmBtn.style.top = '-5px';
    rmBtn.style.right = '-5px';
    rmBtn.style.background = 'var(--accent-danger)';
    rmBtn.style.color = '#fff';
    rmBtn.style.border = 'none';
    rmBtn.style.borderRadius = '50%';
    rmBtn.style.width = '20px';
    rmBtn.style.height = '20px';
    rmBtn.style.cursor = 'pointer';
    rmBtn.style.fontSize = '12px';
    
    rmBtn.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const dt = new DataTransfer();
      for(let j=0; j<editAccumulatedFiles.files.length; j++){
         if (j !== i) dt.items.add(editAccumulatedFiles.files[j]);
      }
      editAccumulatedFiles = dt;
      document.getElementById('listingImagesEdit').files = editAccumulatedFiles.files;
      renderEditImages(listingId);
    };

    wrap.appendChild(img);
    wrap.appendChild(rmBtn);
    container.appendChild(wrap);
  }
}


export function openDetailModal(item) {
  if (!detailModal) return;
  currentReportListing = item;
  window.currentDetailListing = item; // Added for reference if needed
  detailItemTitle.textContent = item.name;
  detailItemIconWrapper.innerHTML = item.svg;
  detailItemIconWrapper.className = `detail-icon-box ${item.colorClass}`;
  detailItemCategory.textContent = item.category;
  detailItemCondition.textContent = item.condition;
  detailItemPrice.textContent = item.price;
  detailItemSeller.textContent = `Listed by @${item.seller}`;
  detailItemDesc.textContent = item.desc;
  
  // Set up photo icon click handler
  const photoIcon = document.getElementById('photoIcon');
  if (photoIcon) {
    photoIcon.onclick = async (e) => {
      e.stopPropagation();
      try {
        const response = await fetch(`/api/listings/${item.id}/images`);
        if (!response.ok) {
          if (noImagesModal) noImagesModal.classList.remove('hidden');
          return;
        }
        const data = await response.json();
        if (!data.success || !data.images || data.images.length === 0) {
          if (noImagesModal) noImagesModal.classList.remove('hidden');
          return;
        }
        currentCarouselImages = data.images.map(img => `data:${img.contentType};base64,${img.data}`);
        currentCarouselIndex = 0;
        carouselImage.src = currentCarouselImages[0];
        updateCarouselIndicators();
        if (imageCarouselModal) imageCarouselModal.classList.remove('hidden');
      } catch (err) {
        console.error('Error fetching images:', err);
        if (noImagesModal) noImagesModal.classList.remove('hidden');
      }
    };
  }

  const wishlistCountEl = document.getElementById('detail-item-wishlist-count');
  if (wishlistCountEl) {
    const wc = item.wishlistCount || 0;
    wishlistCountEl.textContent = `❤️ ${wc} wishlist${wc === 1 ? '' : 's'}`;
  }

  if (btnDetailContact) {
    if (item.seller === state.user.username) {
      btnDetailContact.style.display = 'none';
      if (btnDetailReport) btnDetailReport.style.display = 'none';
    } else {
      btnDetailContact.style.display = 'block';
      btnDetailContact.textContent = 'Contact User';
      btnDetailContact.disabled = false;
      btnDetailContact.onclick = () => {
        promptContactWarning(item.id, btnDetailContact);
      };
      if (btnDetailReport) {
        btnDetailReport.style.display = 'block';
        btnDetailReport.onclick = () => {
          currentReportListing = item;
          if (reportModal) reportModal.classList.remove('hidden');
        };
      }
    }
  }

  // Toggle button details based on owner and wishlist status
  if (item.seller === state.user.username) {
    // Self-listing block
    btnDetailAddWishlist.textContent = "Your Listing 📦";
    btnDetailAddWishlist.disabled = true;
    btnDetailAddWishlist.className = "modal-btn disabled";
    btnDetailAddWishlist.onclick = null;
  } else {
    const isSaved = state.wishlist.some(w => w.id === item.id);
    if (isSaved) {
      btnDetailAddWishlist.textContent = "Remove from Wishlist 💔";
      btnDetailAddWishlist.disabled = false;
      btnDetailAddWishlist.className = "modal-btn danger-color";
      
      btnDetailAddWishlist.onclick = () => {
        removeFromWishlist(item.id);
        btnDetailAddWishlist.textContent = "Add to Wishlist ❤️";
        btnDetailAddWishlist.className = "modal-btn success-color";
        bindDetailAddWishlistAction(item);
      };
    } else {
      btnDetailAddWishlist.textContent = "Add to Wishlist ❤️";
      btnDetailAddWishlist.disabled = false;
      btnDetailAddWishlist.className = "modal-btn success-color";
      
      bindDetailAddWishlistAction(item);
    }
  }

  detailModal.classList.remove('hidden');
}

function bindDetailAddWishlistAction(item) {
  btnDetailAddWishlist.onclick = () => {
    if (!state.wishlist.some(w => w.id === item.id)) {
      state.wishlist.push(item);
      void saveWishlist(state.wishlist.map(w => w.id)).catch(() => {});
      showToast('Added to Wishlist!', 'success');
      
      btnDetailAddWishlist.textContent = "Remove from Wishlist 💔";
      btnDetailAddWishlist.className = "modal-btn danger-color";
      
      btnDetailAddWishlist.onclick = () => {
        removeFromWishlist(item.id);
        btnDetailAddWishlist.textContent = "Add to Wishlist ❤️";
        btnDetailAddWishlist.className = "modal-btn success-color";
        bindDetailAddWishlistAction(item);
      };

      renderWishlist();
      initializeSwiperDeck();
    }
  };
}

export function promptContactWarning(listingId, btnEl) {
  currentContactTarget = listingId;
  currentContactBtn = btnEl;
  if (contactWarningModal) contactWarningModal.classList.remove('hidden');
}

export function openStopSwipingModal() {
  if (stopSwipingModal) stopSwipingModal.classList.remove('hidden');
}

// Sold Modal Logic
let currentSoldListing = null;
const soldModal = document.getElementById('sold-modal');
const btnCloseSoldModal = document.getElementById('btn-close-sold-modal');
const btnSoldYes = document.getElementById('btn-sold-yes');
const btnSoldNo = document.getElementById('btn-sold-no');
const btnSoldConfirm = document.getElementById('btn-sold-confirm');
const soldToDropdownSection = document.getElementById('sold-to-dropdown-section');
const soldToInput = document.getElementById('sold-to-input');
const soldToWrapper = document.getElementById('sold-to-wrapper');
const soldToTrigger = document.getElementById('sold-to-trigger');
const soldToDisplay = document.getElementById('sold-to-display');
const soldToOptions = document.getElementById('sold-to-options');

if (soldToTrigger) {
  soldToTrigger.addEventListener('click', (e) => {
    e.stopPropagation();
    soldToWrapper.classList.toggle('open');
  });
}

function closeSoldModal() {
  if (soldModal) soldModal.classList.add('hidden');
  soldToDropdownSection.classList.add('hidden');
  btnSoldConfirm.classList.add('hidden');
  btnSoldYes.classList.remove('hidden');
  btnSoldNo.classList.remove('hidden');
  currentSoldListing = null;
}

if (btnCloseSoldModal) btnCloseSoldModal.addEventListener('click', closeSoldModal);

if (soldModal) {
  soldModal.addEventListener('click', (e) => {
    if (e.target === soldModal) closeSoldModal();
  });
}

window.openSoldModal = (listing) => {
  currentSoldListing = listing;
  
  // Populate dropdown
  soldToOptions.innerHTML = '';
  soldToDisplay.textContent = '-- Select who bought it --';
  if (soldToInput) soldToInput.value = '';

  const contacted = listing.contactedBy || [];
  if (contacted.length === 0) {
    soldToDisplay.textContent = '(No users have contacted you yet)';
  } else {
    contacted.forEach(u => {
      const opt = document.createElement('div');
      opt.className = 'custom-option';
      opt.setAttribute('data-value', u);
      opt.textContent = `@${u}`;
      
      opt.addEventListener('click', (e) => {
        e.stopPropagation();
        soldToDisplay.textContent = opt.textContent;
        if (soldToInput) soldToInput.value = u;
        soldToWrapper.classList.remove('open');
        soldToOptions.querySelectorAll('.custom-option').forEach(o => o.classList.remove('selected'));
        opt.classList.add('selected');
      });
      
      soldToOptions.appendChild(opt);
    });
  }
  
  soldModal.classList.remove('hidden');
};

if (btnSoldYes) {
  btnSoldYes.addEventListener('click', () => {
    soldToDropdownSection.classList.remove('hidden');
    btnSoldConfirm.classList.remove('hidden');
    btnSoldYes.classList.add('hidden');
    btnSoldNo.classList.add('hidden');
  });
}

if (btnSoldNo) {
  btnSoldNo.addEventListener('click', () => {
    if (!currentSoldListing) return;
    const listingToDelete = currentSoldListing;
    closeSoldModal();
    if (window.openDeleteModal) {
      window.openDeleteModal(listingToDelete);
    }
  });
}

if (btnSoldConfirm) {
  btnSoldConfirm.addEventListener('click', async () => {
    if (!currentSoldListing) return;
    const soldTo = soldToInput ? soldToInput.value : '';
    if (!soldTo) {
      showToast('Please select the user who bought it.', 'error');
      return;
    }
    
    try {
      showToast('Marking as sold and notifying others...', 'info');
      await markListingSold(currentSoldListing.id, soldTo);
      
      // Update local state to sold
      const idx = state.listings.findIndex(l => l.id === currentSoldListing.id);
      if (idx !== -1) {
        state.listings[idx].status = 'sold';
        state.listings[idx].soldTo = soldTo;
      }
      
      renderFeedListings();
      renderMyListings();
      showToast('Listing sold! Others have been notified. 🎉', 'success');
      closeSoldModal();
    } catch (err) {
      showToast(err.message || 'Failed to mark sold.', 'error');
    }
  });
}

// Delete Modal Logic
let currentDeleteListing = null;
const deleteModal = document.getElementById('delete-modal');
const btnCloseDeleteModal = document.getElementById('btn-close-delete-modal');
const btnDeleteCancel = document.getElementById('btn-delete-cancel');
const btnDeleteConfirm = document.getElementById('btn-delete-confirm');

function closeDeleteModal() {
  if (deleteModal) deleteModal.classList.add('hidden');
  currentDeleteListing = null;
}

if (btnCloseDeleteModal) btnCloseDeleteModal.addEventListener('click', closeDeleteModal);
if (btnDeleteCancel) btnDeleteCancel.addEventListener('click', closeDeleteModal);
if (deleteModal) {
  deleteModal.addEventListener('click', (e) => {
    if (e.target === deleteModal) closeDeleteModal();
  });
}

window.openDeleteModal = (listing) => {
  currentDeleteListing = listing;
  if (deleteModal) deleteModal.classList.remove('hidden');
};

if (btnDeleteConfirm) {
  btnDeleteConfirm.addEventListener('click', async () => {
    if (!currentDeleteListing) return;
    try {
      showToast('Deleting listing...', 'info');
      btnDeleteConfirm.disabled = true;
      btnDeleteConfirm.textContent = 'Deleting...';
      
      await deleteListing(currentDeleteListing.id);
      
      const idx = state.listings.findIndex(l => l.id === currentDeleteListing.id);
      if (idx !== -1) {
        state.listings[idx].status = 'deleted';
      }
      
      renderFeedListings();
      renderMyListings();
      showToast('Listing deleted successfully.', 'success');
      closeDeleteModal();
    } catch (err) {
      showToast(err.message || 'Failed to delete listing.', 'error');
    } finally {
      btnDeleteConfirm.disabled = false;
      btnDeleteConfirm.textContent = 'Yes, Delete It';
    }
  });
}
