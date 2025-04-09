export async function getLayoutData() {
    try {
        const response = await fetch('/api/layout');
        if (!response.ok) {
            console.error(`HTTP error! status: ${response.status}`);
            // Return fallback data instead of trying to create a response
            return getFallbackLayoutData();
        }
        return await response.json();
    } catch (error) {
        console.error('Failed to fetch layout data:', error);
        return getFallbackLayoutData();
    }
}

function getFallbackLayoutData() {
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