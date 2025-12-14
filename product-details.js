document.addEventListener('DOMContentLoaded', () => {
    const productName = document.getElementById('product-name');
    const productPrice = document.getElementById('product-price');
    const productImg = document.getElementById('product-img');
    const productDetailsList = document.getElementById('product-details-list');
    const productDescription = document.getElementById('product-description');
    const addToBagButton = document.getElementById('add-to-bag');

    const getProductCodeFromLocalStorage = () => {
        return localStorage.getItem('selectedProductId');
    };

    const fetchProductDetails = async (code) => {
        try {
            const response = await fetch(`/api/products/${code}`);
            if (!response.ok) {
                throw new Error('Product not found');
            }
            const product = await response.json();
            displayProductDetails(product);
        } catch (error) {
            console.error('Error fetching product details:', error);
            // Try fallback: see if the click handler provided product data in localStorage
            const fallback = localStorage.getItem('selectedProductData');
            if (fallback) {
                try {
                    const product = JSON.parse(fallback);
                    displayProductDetails(product);
                    return;
                } catch (e) {
                    console.error('Failed to parse selectedProductData fallback', e);
                }
            }

            // Handle error display on the page
            const container = document.querySelector('.container');
            if (container) container.innerHTML = `<h1>Product not found</h1><p>${error.message}</p>`;
        }
    };

    const displayProductDetails = (product) => {
        productName.textContent = product.name;
        productPrice.textContent = `BDT ${product.price.toLocaleString()}`;
        productImg.src = product.image;
        productImg.alt = product.name;

        // Clear and populate details list
        productDetailsList.innerHTML = '';
        if (product.details && product.details.length > 0) {
            product.details.forEach(detail => {
                const li = document.createElement('li');
                li.textContent = detail;
                productDetailsList.appendChild(li);
            });
        }

        productDescription.textContent = product.description || 'No description available.';

        // Size / Variant selection handling
        const sizesContainer = document.getElementById('sizes-container');
        const sizeSelectorWrapper = document.querySelector('.size-selector');
        let selectedSize = null;
        const category = (product.category || '').toLowerCase();

        // Hide size selector entirely for watches
        if (category === 'watches') {
            if (sizeSelectorWrapper) sizeSelectorWrapper.style.display = 'none';
            // ensure sizesContainer is cleared
            if (sizesContainer) sizesContainer.innerHTML = '';
        } else {
            if (sizeSelectorWrapper) sizeSelectorWrapper.style.display = '';

            // Decide whether this product should show size selector or volume/variant selector
            if (category === 'fragrance') {
            // For perfumes, use volumes/variants instead of clothing sizes
            const volumes = (product.volumes && product.volumes.length) ? product.volumes : ['50ml', '100ml'];
            // Clear existing buttons
            sizesContainer.innerHTML = '';
            volumes.forEach(vol => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'size-btn';
                btn.setAttribute('data-size', vol);
                btn.textContent = vol;
                btn.addEventListener('click', () => {
                    // clear previous selection
                    sizesContainer.querySelectorAll('.size-btn').forEach(b => b.classList.remove('selected'));
                    btn.classList.add('selected');
                    selectedSize = vol;
                });
                sizesContainer.appendChild(btn);
            });
            } else if (category === 'sandals') {
                const sandalSizes = [40, 41, 42, 43, 44];
                sizesContainer.innerHTML = ''; // Clear existing buttons
                sandalSizes.forEach(size => {
                    const btn = document.createElement('button');
                    btn.type = 'button';
                    btn.className = 'size-btn';
                    btn.setAttribute('data-size', size);
                    btn.textContent = size;
                    btn.addEventListener('click', () => {
                        sizesContainer.querySelectorAll('.size-btn').forEach(b => b.classList.remove('selected'));
                        btn.classList.add('selected');
                        selectedSize = size;
                    });
                    sizesContainer.appendChild(btn);
                });
            } else if (category === 'jeans') {
                const jeansSizes = [26,28,30,32,34,36];
                sizesContainer.innerHTML = ''; // Clear existing buttons
                jeansSizes.forEach(size => {
                    const btn = document.createElement('button');
                    btn.type = 'button';
                    btn.className = 'size-btn';
                    btn.setAttribute('data-size', size);
                    btn.textContent = size;
                    btn.addEventListener('click', () => {
                        sizesContainer.querySelectorAll('.size-btn').forEach(b => b.classList.remove('selected'));
                        btn.classList.add('selected');
                        selectedSize = size;
                    });
                    sizesContainer.appendChild(btn);
                });
            }
            else {
            // Clothing/products with sizes
            const defaultSizes = ['XS','S','M','L','XL','2XL','3XL'];
            const availableSizes = (product.sizes && product.sizes.length > 0) ? product.sizes : defaultSizes;
            // If product provides sizes array, mark unavailable ones as disabled
            Array.from(sizesContainer.querySelectorAll('.size-btn')).forEach(btn => {
                const size = btn.getAttribute('data-size');
                if (!availableSizes.includes(size)) {
                    btn.classList.add('disabled');
                    btn.setAttribute('aria-disabled', 'true');
                } else {
                    btn.classList.remove('disabled');
                    btn.removeAttribute('aria-disabled');
                }

                btn.addEventListener('click', (e) => {
                    if (btn.classList.contains('disabled')) return;
                    // clear previous selection
                    sizesContainer.querySelectorAll('.size-btn').forEach(b => b.classList.remove('selected'));
                    btn.classList.add('selected');
                    selectedSize = size;
                });
            });
            }
        }

        // Remove any previous listener to avoid duplicate handlers when re-rendering
        addToBagButton.onclick = null;
        addToBagButton.addEventListener('click', () => {
            // Determine if size/variant selection is required for this product
            const sizesBtns = sizesContainer.querySelectorAll('.size-btn');
            const sizesExist = sizesBtns.length > 0;
            // For watches we do not require a size selection (optional)
            const category = (product.category || '').toLowerCase();
            const selectionRequired = sizesExist && category !== 'watches';

            if (selectionRequired && !selectedSize) {
                alert('Please select a size or variant before adding to bag.');
                return;
            }

            // Prefer the global addToCart (from script.js) so header/cart is consistent across pages
            if (typeof window.addToCart === 'function') {
                window.addToCart(product.name, product.price, selectedSize, product.image);
            } else {
                // Fallback: maintain a local 'illiyeenCart' similar to global implementation
                let localCart = JSON.parse(localStorage.getItem('illiyeenCart')) || [];
                const itemId = `${product.name}-${selectedSize || ''}`;
                const existing = localCart.find(it => it.id === itemId);
                if (existing) {
                    existing.quantity = (existing.quantity || 1) + 1;
                    alert('Increased quantity in your bag.');
                } else {
                    localCart.push({ id: itemId, name: product.name, price: product.price, size: selectedSize, image: product.image, quantity: 1 });
                    alert('Product added to your bag!');
                }
                localStorage.setItem('illiyeenCart', JSON.stringify(localCart));
                if (typeof window.updateCartCounter === 'function') window.updateCartCounter();
            }
        });
    };

    // We rely on the global cart functions in `script.js` for consistent cart storage and header updates.
    // Fallbacks are handled inline where needed.


    const productCode = getProductCodeFromLocalStorage();
    if (productCode) {
        fetchProductDetails(productCode);
    } else {
        console.error('No product code found in URL.');
        const container = document.querySelector('.container');
        container.innerHTML = '<h1>No product code specified.</h1>';
    }

    // Update header cart count on page load (use global function if available)
    if (typeof window.updateCartCounter === 'function') window.updateCartCounter();
});