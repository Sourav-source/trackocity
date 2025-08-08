


// for retrying api requests
// example usage : retryRequest(() => http.get(`/setting/resource_useage`), 3, 1000); 
// 
export async function retryRequest(fn, retries = 3, delay = 1500) {
    for (let attempt = 1; attempt <= retries; attempt++) {
        try {
            return await fn(); // Try the function
        } catch (error) {
            if (attempt === retries) throw error; // Last attempt, throw error
            await new Promise(res => setTimeout(res, delay)); // Wait before retry
        }
    }
}