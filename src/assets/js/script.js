const productCatalogItems = document.querySelectorAll(".product-catalog-item");
const filterButtons = document.querySelectorAll(".product-filter-section__button");
const showHiddenCheckbox = document.querySelector("#show-hidden-checkbox");
const showHiddenCheckboxStyleElement = document.querySelector("#custom-show-hidden-checkbox");

const hiddenProductItemClassName = 'product-catalog-item--hidden';
const filterBadgeActiveClassName = 'product-catalog-item__filter-badge--active';
const translucentCatalogItemClassName = 'product-catalog-item--translucent';
const HIDDEN = 'hidden';
const FAVOURITE = 'favourite';
const COMPARISON = 'comparison';
const ALL = 'all';
let activeFilterButtonType = ALL;
let isShowHiddenCheckboxActive = showHiddenCheckbox.checked;
let savedProducts;

window.addEventListener('load', loadProductsFromLocalStorage);
productCatalogItems.forEach(product => product.addEventListener('click', handleProductCatalogItemClick));
showHiddenCheckbox.addEventListener('change', handleShowHiddenCheckboxChange);
filterButtons.forEach(filterButton => filterButton.addEventListener('click', handleFilterButtonClick));

function loadProductsFromLocalStorage() {
    savedProducts = JSON.parse(localStorage.getItem('products'));
    savedProducts = savedProducts === null ? {} : savedProducts;
    productCatalogItems.forEach(product => initializeProduct(product));
    saveProductsToLocalStorage();
}

function saveProductsToLocalStorage() {
    localStorage.setItem('products', JSON.stringify(savedProducts));
}

function prepareProduct() {
    return {
        [HIDDEN]: false,
        [FAVOURITE]: false,
        [COMPARISON]: false
    };
}

function handleProductCatalogItemClick(e) {
    let productCatalogItem = e.currentTarget;
    let filterBadge = e.target.closest('[data-type]');
    let productId = productCatalogItem.id;
    if (filterBadge === null) {
        return;
    }
    let filterBadgeType = filterBadge.dataset.type;
    const isFilterActive = filterBadge.classList.toggle(filterBadgeActiveClassName);
    if (filterBadgeType === HIDDEN) {
        productCatalogItem.classList.toggle(translucentCatalogItemClassName);
    }
    savedProducts[productId][filterBadgeType] = isFilterActive;
    updateProductItemVisibility(productCatalogItem);
    saveProductsToLocalStorage();
}

function updateProductItemVisibility(productCatalogItem) {
    const savedProduct = savedProducts[productCatalogItem.id];
    const productEligibleToShow = (savedProduct[activeFilterButtonType] || activeFilterButtonType === ALL)
        && (!savedProduct[HIDDEN] || isShowHiddenCheckboxActive);
    if (productEligibleToShow) {
        productCatalogItem.classList.remove(hiddenProductItemClassName);
    } else {
        productCatalogItem.classList.add(hiddenProductItemClassName);
    }
}

function handleShowHiddenCheckboxChange(e) {
    isShowHiddenCheckboxActive = e.target.checked;
    showHiddenCheckboxStyleElement.classList.toggle('custom-checkbox--active');
    productCatalogItems.forEach(product => updateProductItemVisibility(product));
}

function handleFilterButtonClick(e) {
    const productFilterSectionButtonActiveClassName = 'product-filter-section__button--active';
    const clickedFilterButton = e.target;
    activeFilterButtonType = clickedFilterButton.dataset.type;

    filterButtons.forEach(
        filterButton => filterButton.classList.remove(productFilterSectionButtonActiveClassName));
    clickedFilterButton.classList.add(productFilterSectionButtonActiveClassName);
    productCatalogItems.forEach(product => updateProductItemVisibility(product));
}

function initializeBadgesStyle(productCatalogItem) {
    let filterBadges = productCatalogItem.querySelectorAll('[data-type]');
    filterBadges
        .forEach(filterBadge => {
            if (savedProducts[productCatalogItem.id][filterBadge.dataset.type]) {
                filterBadge.classList.add(filterBadgeActiveClassName)
            }
        });
    if (savedProducts[productCatalogItem.id][HIDDEN]) {
        productCatalogItem.classList.add(translucentCatalogItemClassName);
    }
}

function initializeProduct(productCatalogItem) {
    if (savedProducts[productCatalogItem.id] === undefined) {
        savedProducts[productCatalogItem.id] = prepareProduct();
    }
    updateProductItemVisibility(productCatalogItem);
    initializeBadgesStyle(productCatalogItem);
}