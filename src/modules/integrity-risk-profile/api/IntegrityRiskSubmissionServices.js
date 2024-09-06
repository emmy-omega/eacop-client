// integrityRiskFormSubmissionService.jsx
import axios from 'axios';

// Function to submit the form data to an endpoint
export const submitIntegrityRiskForm = async (formData) => {
    try {
        // Replace this with the actual endpoint where you want to submit the data
        const endpoint = 'https://your-api-endpoint.com/integrity-risk-submit';

        const response = await axios.post(endpoint, formData, {
            headers: {
                'Content-Type': 'application/json'
            }
        });

        // Return response from the server
        return response.data;
    } catch (error) {
        console.error('Error submitting the form:', error);
        throw error; // Rethrow the error so it can be handled in the form
    }
};
