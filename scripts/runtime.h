#include <node_api.h>
#include <sandbox.h>

// Swift cannot import these deprecated Seatbelt functions directly.
static inline int apply_sandbox_profile(const char *profile) {
    char *message = NULL;
    int status = sandbox_init(profile, 0, &message);
    if (message) sandbox_free_error(message);
    return status;
}
