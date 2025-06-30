// Test script to verify grammar check functionality
const testGrammarCheck = async () => {
  try {
    const response = await fetch('http://localhost:5000/api/ai/grammar-check', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({
        text: "This is a test sentence with some grammer errors and typos that need to be corrected."
      })
    });

    const data = await response.json();
    console.log('Grammar check response:', data);
    console.log('Status:', response.status);
    
    if (response.ok) {
      console.log('✓ Grammar check working with Platform Owner API key');
    } else {
      console.log('✗ Grammar check failed:', data.message);
    }
  } catch (error) {
    console.error('Error testing grammar check:', error);
  }
};

testGrammarCheck();