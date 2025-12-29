const fs = require('fs').promises;
const path = require('path');

class StorageService {
  constructor() {
    this.dataDir = path.join(__dirname, '../../data');
    this.ideasFile = path.join(this.dataDir, 'ideas.json');
    this.templatesFile = path.join(this.dataDir, 'templates.json');
    this.init();
  }

  async init() {
    try {
      await fs.mkdir(this.dataDir, { recursive: true });
      
      // Tạo file ideas.json nếu chưa có
      try {
        await fs.access(this.ideasFile);
      } catch {
        await fs.writeFile(this.ideasFile, JSON.stringify([], null, 2));
      }

      // Tạo file templates.json nếu chưa có
      try {
        await fs.access(this.templatesFile);
      } catch {
        await fs.writeFile(this.templatesFile, JSON.stringify(this.getDefaultTemplates(), null, 2));
      }
    } catch (error) {
      console.error('Lỗi khởi tạo storage:', error);
    }
  }

  async saveIdea(idea) {
    try {
      const ideas = await this.getAllIdeas();
      const newIdea = {
        ...idea,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      ideas.push(newIdea);
      await fs.writeFile(this.ideasFile, JSON.stringify(ideas, null, 2));
      return newIdea;
    } catch (error) {
      console.error('Lỗi lưu ý tưởng:', error);
      throw new Error('Không thể lưu ý tưởng');
    }
  }

  async getAllIdeas() {
    try {
      const data = await fs.readFile(this.ideasFile, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      return [];
    }
  }

  async getIdeasByTopic(topic) {
    const ideas = await this.getAllIdeas();
    return ideas.filter(idea => 
      idea.topic && idea.topic.toLowerCase().includes(topic.toLowerCase())
    );
  }

  async getIdeasByType(contentType) {
    const ideas = await this.getAllIdeas();
    return ideas.filter(idea => idea.contentType === contentType);
  }

  async deleteIdea(ideaId) {
    try {
      const ideas = await this.getAllIdeas();
      const filteredIdeas = ideas.filter(idea => idea.id !== ideaId);
      await fs.writeFile(this.ideasFile, JSON.stringify(filteredIdeas, null, 2));
      return true;
    } catch (error) {
      console.error('Lỗi xóa ý tưởng:', error);
      return false;
    }
  }

  async updateIdea(ideaId, updates) {
    try {
      const ideas = await this.getAllIdeas();
      const ideaIndex = ideas.findIndex(idea => idea.id === ideaId);
      
      if (ideaIndex === -1) {
        throw new Error('Không tìm thấy ý tưởng');
      }

      ideas[ideaIndex] = {
        ...ideas[ideaIndex],
        ...updates,
        updatedAt: new Date().toISOString()
      };

      await fs.writeFile(this.ideasFile, JSON.stringify(ideas, null, 2));
      return ideas[ideaIndex];
    } catch (error) {
      console.error('Lỗi cập nhật ý tưởng:', error);
      throw new Error('Không thể cập nhật ý tưởng');
    }
  }

  getDefaultTemplates() {
    return {
      blog: {
        "how-to": {
          name: "Hướng dẫn How-to",
          structure: [
            "Giới thiệu vấn đề",
            "Tại sao cần giải quyết",
            "Các bước thực hiện chi tiết",
            "Tips và lưu ý",
            "Kết luận và call-to-action"
          ]
        },
        "listicle": {
          name: "Bài viết dạng List",
          structure: [
            "Mở bài hấp dẫn",
            "Danh sách các điểm chính",
            "Giải thích chi tiết từng điểm",
            "Tổng kết và khuyến nghị"
          ]
        },
        "review": {
          name: "Đánh giá Review",
          structure: [
            "Giới thiệu sản phẩm/dịch vụ",
            "Ưu điểm",
            "Nhược điểm",
            "So sánh với đối thủ",
            "Kết luận và đánh giá"
          ]
        }
      },
      social: {
        "engagement": {
          name: "Tăng tương tác",
          elements: ["Hook hấp dẫn", "Nội dung giá trị", "Call-to-action rõ ràng", "Hashtags phù hợp"]
        },
        "storytelling": {
          name: "Kể chuyện",
          elements: ["Bối cảnh", "Xung đột/thách thức", "Giải pháp", "Bài học rút ra"]
        }
      }
    };
  }

  async getTemplates() {
    try {
      const data = await fs.readFile(this.templatesFile, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      return this.getDefaultTemplates();
    }
  }
}

module.exports = new StorageService();