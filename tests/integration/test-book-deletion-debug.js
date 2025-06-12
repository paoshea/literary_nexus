/**
 * Test Book Deletion with Proper Authentication
 * Debugs the complete deletion flow
 */

async function testBookDeletion() {
  console.log("=== Book Deletion Debug Test ===");
  
  // First, check current books
  try {
    const booksResponse = await fetch('http://localhost:5000/api/books', {
      credentials: 'include'
    });
    
    if (booksResponse.ok) {
      const books = await booksResponse.json();
      console.log("Current books:", books.map(b => ({ id: b.id, title: b.title })));
      
      if (books.length > 0) {
        const bookToDelete = books[0];
        console.log(`\nAttempting to delete book: ${bookToDelete.id} - "${bookToDelete.title}"`);
        
        // Try to delete the first book
        const deleteResponse = await fetch(`http://localhost:5000/api/books/${bookToDelete.id}`, {
          method: 'DELETE',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json'
          }
        });
        
        const deleteResult = await deleteResponse.text();
        console.log("Delete response status:", deleteResponse.status);
        console.log("Delete response:", deleteResult);
        
        if (deleteResponse.ok) {
          console.log("✅ Book deletion successful!");
          
          // Verify deletion by checking books again
          const verifyResponse = await fetch('http://localhost:5000/api/books', {
            credentials: 'include'
          });
          
          if (verifyResponse.ok) {
            const remainingBooks = await verifyResponse.json();
            console.log("Remaining books:", remainingBooks.map(b => ({ id: b.id, title: b.title })));
          }
        } else {
          console.log("❌ Book deletion failed");
        }
      } else {
        console.log("No books found to delete");
      }
    } else {
      console.log("Failed to fetch books:", booksResponse.status);
    }
  } catch (error) {
    console.error("Error during test:", error);
  }
}

// Run the test
testBookDeletion();