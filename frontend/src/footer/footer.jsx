import { Box, Container, Stack, Typography } from "@mui/material";

export default function Footer() {

    return (
        <div>
            <Box component="footer" sx={{ mt: 4, py: 3, bgcolor: "rgba(0,0,0,0.7)" }}>
                <Container maxWidth="lg">
                    <Stack
                        direction={{ xs: "column", sm: "row" }}
                        justifyContent="space-between"
                        alignItems={{ xs: "flex-start", sm: "center" }}
                        spacing={2}
                    >
                        <Typography variant="body2" color="grey.300">
                            © {new Date().getFullYear()} Hire a Nurse. All rights reserved.
                        </Typography>

                        <Stack direction="row" spacing={2}>
                            <Typography variant="body2" color="grey.400">
                                Made for demonstration purposes.
                            </Typography>
                        </Stack>
                    </Stack>
                </Container>
            </Box>
        </div>
    )
}
