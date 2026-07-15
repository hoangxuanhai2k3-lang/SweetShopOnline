import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.when;

import com.example.chatbot.service.ChatService;
import com.example.chatbot.dto.ChatRequest;
import com.example.chatbot.dto.ChatResponse;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

public class ChatServiceTest {

    @InjectMocks
    private ChatService chatService;

    @BeforeEach
    public void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    public void testProcessMessage() {
        ChatRequest request = new ChatRequest();
        request.setUserId("user123");
        request.setMessage("What is the price of product X?");

        ChatResponse response = chatService.processMessage(request);

        assertEquals("The price of product X is $100.", response.getResponseMessage());
    }
}