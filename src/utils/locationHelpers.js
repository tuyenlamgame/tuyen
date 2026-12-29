/**
 * Lấy vị trí (thứ hạng) của tài khoản hiện tại trên bảng xếp hạng thành viên.
 */
export function getUserRankInfo(members, currentUser) {
  if (!currentUser) return null;
  const userKey = String(currentUser.name || "").trim().toLowerCase();
  const index = members.findIndex((member) => member.key === userKey);

  if (index === -1) {
    return {
      ranked: false,
      rank: null,
      totalMembers: members.length,
      postCount: 0,
      totalLikes: 0,
    };
  }

  const entry = members[index];
  return {
    ranked: true,
    rank: index + 1,
    totalMembers: members.length,
    postCount: entry.postCount,
    totalLikes: entry.totalLikes,
  };
}

/**
 * Định dạng tọa độ theo chuẩn ngắn gọn dễ đọc.
 */
export function formatCoordinates(lat, lng) {
  const latNum = Number(lat);
  const lngNum = Number(lng);
  if (!Number.isFinite(latNum) || !Number.isFinite(lngNum)) return "";
  return `${latNum.toFixed(5)}, ${lngNum.toFixed(5)}`;
}

/**
 * Định dạng thời gian cập nhật vị trí.
 */
export function formatLocationTime(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const mo = String(date.getMonth() + 1).padStart(2, "0");
  return `${hh}:${mm} · ${dd}/${mo}`;
}

/**
 * Lấy thông tin địa chỉ từ tọa độ bằng OpenStreetMap Nominatim (tùy chọn).
 */
export async function reverseGeocode(lat, lng) {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${encodeURIComponent(
      lat
    )}&lon=${encodeURIComponent(lng)}&zoom=14&accept-language=vi`;
    const response = await fetch(url, {
      headers: { Accept: "application/json" },
    });
    if (!response.ok) return "";
    const data = await response.json();
    const addr = data?.address || {};
    const parts = [
      addr.suburb || addr.quarter || addr.neighbourhood,
      addr.city_district || addr.district || addr.county,
      addr.city || addr.town || addr.state,
    ].filter(Boolean);
    if (parts.length > 0) return parts.join(", ");
    return data?.display_name ? String(data.display_name).split(",").slice(0, 3).join(",").trim() : "";
  } catch {
    return "";
  }
}

/**
 * Lấy vị trí địa lý hiện tại của trình duyệt qua Geolocation API.
 */
export function requestCurrentLocation() {
  return new Promise((resolve, reject) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      reject(new Error("Trình duyệt không hỗ trợ định vị GPS."));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        const accuracy = Math.round(position.coords.accuracy || 0);
        const address = await reverseGeocode(lat, lng);

        resolve({
          lat,
          lng,
          accuracy,
          address,
          updatedAt: new Date().toISOString(),
        });
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          reject(new Error("Bạn chưa cấp quyền truy cập vị trí trên trình duyệt."));
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          reject(new Error("Không thể xác định vị trí lúc này."));
        } else if (error.code === error.TIMEOUT) {
          reject(new Error("Quá thời gian chờ định vị. Vui lòng thử lại."));
        } else {
          reject(new Error("Không lấy được vị trí hiện tại."));
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 60000,
      }
    );
  });
}
