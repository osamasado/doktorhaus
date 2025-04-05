export async function getLayoutData() {
    try {
        const response = await fetch('/api/layout');
        if (!response.ok) {
            return NextResponse.json(
                { error: `HTTP error! status: ${response.status}` },
                { status: 400 }
            );
        }
        return await response.json();
    } catch (error) {
        console.error('Failed to fetch layout data:', error);
        // Return fallback data
        return {
            header: {
                sloganText: "Default Slogan",
                textColor: "#000000",
                backgroundColor: "#ffffff",
                logoImage: null,
                backgroundImage: null,
                menuItems: []
            },
            footer: {
                text: "#ffffff",
                textColor: "#ffffff",
                backgroundColor: "#333333",
                backgroundImage: null,
                socialLinks: {
                    facebook: "",
                    instagram: "",
                    twitter: "",
                    linkedin: ""
                },
                menuItems: []
            }
        };
    }
}